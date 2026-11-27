import { env } from "cloudflare:workers";
import { runInDurableObject } from "cloudflare:test";
import { expect, test } from "vitest";
import { createSqlStore, StoreError, type Store } from "./store";

function withStore<T>(fn: (store: Store, storage: DurableObjectStorage) => T): Promise<T> {
  const stub = env.TOURNAMENT.get(env.TOURNAMENT.idFromName(crypto.randomUUID()));
  return runInDurableObject(stub, (_instance, state) =>
    fn(createSqlStore(state.storage, true), state.storage),
  );
}

function codeOf(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (error) {
    if (error instanceof StoreError) return error.code;
    throw error;
  }
  return undefined;
}

test("空の Durable Object では初期スケジュール95試合を version 1 で作る", async () => {
  const state = await withStore((store) => store.read());
  expect(state.version).toBe(1);
  expect(state.matches).toHaveLength(95);
  expect(state.teams).toHaveLength(40);
  expect(state.matches.every((m) => m.status === "SCHEDULED")).toBe(true);
});

test("ロゴをチームに関連付けてSQLiteから読み出す", async () => {
  const result = await withStore((store, storage) => {
    store.read();
    const logoId = "logo-a1";
    storage.sql.exec(
      "INSERT INTO logos (id, content_type, data_base64, created_at) VALUES (?, ?, ?, ?)",
      logoId,
      "image/png",
      "AQID",
      new Date().toISOString(),
    );
    storage.sql.exec("UPDATE teams SET logo_id = ? WHERE id = ?", logoId, "A1");
    return { state: store.read(), logo: store.readLogo(logoId) };
  });
  expect(result.state.teams.find((team) => team.id === "A1")?.logoId).toBe("logo-a1");
  expect(result.logo).toEqual({ contentType: "image/png", dataBase64: "AQID" });
});

test("2回目の read は作り直さず同じ version を返す", async () => {
  const [first, second] = await withStore((store) => [store.read(), store.read()]);
  expect(second.version).toBe(first.version);
  expect(second.matches).toEqual(first.matches);
});

test("保存済みの旧開催日を新しい開催日へ一度だけ移行する", async () => {
  const result = await withStore((store, storage) => {
    const before = store.read();
    const match = before.matches[0];
    const previousStart = "2026-09-26T00:00:00.000Z";
    storage.sql.exec(
      "UPDATE matches SET data = ? WHERE id = ?",
      JSON.stringify({ ...match, scheduledStart: previousStart }),
      match.id,
    );
    storage.sql.exec("DELETE FROM store_migrations WHERE id = ?", "schedule-date-2026-12-20");

    const after = createSqlStore(storage).read();
    const repeated = createSqlStore(storage).read();
    return { before, after, repeated, matchId: match.id, previousStart };
  });

  const migrated = result.after.matches.find((match) => match.id === result.matchId)!;
  expect(migrated.scheduledStart).toBe(
    new Date(Date.parse(result.previousStart) + 85 * 24 * 60 * 60 * 1_000).toISOString(),
  );
  expect(result.after.version).toBe(result.before.version + 1);
  expect(result.repeated.version).toBe(result.after.version);
});

test("patchMatch は対象の試合だけを書き換え、version を1つ増やす", async () => {
  const { before, after } = await withStore((store) => {
    const before = store.read();
    const after = store.patchMatch(before.matches[0].id, { homeScore: 3, status: "LIVE" });
    return { before, after };
  });
  expect(after.version).toBe(before.version + 1);
  expect(after.matches[0]).toEqual({ ...before.matches[0], homeScore: 3, status: "LIVE" });
  expect(after.matches.slice(1)).toEqual(before.matches.slice(1));
});

test("全ステージでカードを時刻付きで記録・削除できる", async () => {
  const result = await withStore((store, storage) => {
    // チームが決まっていない（TBD）試合は始められない。保存のたびに決勝トーナメントのチームは
    // 結果から入れ直されるので、試合を始める直前にその試合だけチームを入れる。
    const [home, away] = store.read().teams;
    let state = store.read();
    for (const stage of ["GROUP", "R16", "QF", "SF", "FINAL"] as const) {
      const found = state.matches.find((item) => item.stage === stage)!;
      const match = { ...found, homeTeamId: home.id, awayTeamId: away.id };
      if (stage !== "GROUP") {
        storage.sql.exec(
          "UPDATE matches SET data = ? WHERE id = ?",
          JSON.stringify(match),
          match.id,
        );
      }
      store.patchMatch(match.id, { status: "LIVE" });
      state = store.addCard(match.id, match.homeTeamId, "YELLOW", {
        memberId: `m-${stage}`,
        playerName: "Player 1",
        backNumber: 1,
      });
    }
    const recorded = state.cards!;
    return { recorded, afterRemove: store.removeCard(recorded[0].id).cards! };
  });

  expect(result.recorded.map((card) => card.color)).toEqual([
    "YELLOW",
    "YELLOW",
    "YELLOW",
    "YELLOW",
    "YELLOW",
  ]);
  expect(new Set(result.recorded.map((card) => card.matchId))).toHaveProperty("size", 5);
  expect(result.recorded.every((card) => card.minute >= 1 && card.createdAt.length > 0)).toBe(true);
  expect(result.afterRemove).toHaveLength(4);
});

test("カードは Unknown player には出せない", async () => {
  const error = await withStore((store) => {
    const match = store.read().matches[0];
    store.patchMatch(match.id, { status: "LIVE" });
    try {
      store.addCard(match.id, match.homeTeamId, "YELLOW", {
        memberId: null,
        playerName: null,
        backNumber: null,
      });
      return null;
    } catch (reason) {
      return (reason as { code?: string }).code;
    }
  });
  expect(error).toBe("INVALID_PLAYER");
});

test("同じ選手の2枚目のイエローでレッドも自動で入り、2枚目を消すとレッドも消える", async () => {
  const result = await withStore((store) => {
    const match = store.read().matches[0];
    store.patchMatch(match.id, { status: "LIVE" });
    const player = { memberId: "m-1", playerName: "Player 1", backNumber: 1 };
    const other = { memberId: "m-2", playerName: "Player 2", backNumber: 2 };
    store.addCard(match.id, match.homeTeamId, "YELLOW", player);
    const otherYellow = store.addCard(match.id, match.homeTeamId, "YELLOW", other).cards!;
    const second = store.addCard(match.id, match.homeTeamId, "YELLOW", player).cards!;
    // 退場した選手にもカードは出せる。3枚目のイエローではレッドは増えない。
    const third = store.addCard(match.id, match.homeTeamId, "YELLOW", player).cards!;
    const secondYellow = second.filter((card) => card.color === "YELLOW").at(-1)!;
    const afterRemove = store.removeCard(secondYellow.id).cards!;
    return { otherYellow, second, third, secondYellow, afterRemove };
  });
  expect(result.otherYellow.map((card) => card.color)).toEqual(["YELLOW", "YELLOW"]);
  expect(result.second.map((card) => card.color)).toEqual(["YELLOW", "YELLOW", "YELLOW", "RED"]);
  const red = result.second[3];
  expect(red).toMatchObject({ memberId: "m-1", sourceCardId: result.secondYellow.id });
  expect(red.minute).toBe(result.secondYellow.minute);
  expect(result.third.map((card) => card.color)).toEqual([
    "YELLOW",
    "YELLOW",
    "YELLOW",
    "RED",
    "YELLOW",
  ]);
  expect(result.afterRemove.map((card) => card.color)).toEqual(["YELLOW", "YELLOW", "YELLOW"]);
});

test("試合の並び順は保存後も変わらない", async () => {
  const ids = await withStore((store) => {
    const before = store.read().matches.map((m) => m.id);
    store.patchMatch(before[10], { awayScore: 1 });
    return { before, after: store.read().matches.map((m) => m.id) };
  });
  expect(ids.after).toEqual(ids.before);
});

test("許可外フィールドの更新を拒否し、何も書き込まない", async () => {
  const result = await withStore((store) => {
    const before = store.read();
    const code = codeOf(() => store.patchMatch(before.matches[0].id, { court: 2 }));
    return { code, before, after: store.read() };
  });
  expect(result.code).toBe("FIELD_NOT_PATCHABLE");
  expect(result.after).toEqual(result.before);
});

test("型が不正な値の更新を拒否し、何も書き込まない", async () => {
  const result = await withStore((store) => {
    const before = store.read();
    const code = codeOf(() =>
      store.patchMatch(before.matches[0].id, { homeScore: "banana" as unknown as number }),
    );
    return { code, before, after: store.read() };
  });
  expect(result.code).toBe("INVALID_FIELD_VALUE");
  expect(result.after).toEqual(result.before);
});

test("存在しない試合IDを拒否する", async () => {
  const code = await withStore((store) => codeOf(() => store.patchMatch("NOPE", { homeScore: 1 })));
  expect(code).toBe("UNKNOWN_MATCH");
});

test("replaceMatches は全試合を置き換え、version を増やす", async () => {
  const result = await withStore((store) => {
    const before = store.read();
    const replaced = before.matches.map((m) => ({ ...m, homeScore: 9 }));
    return { before, after: store.replaceMatches(replaced) };
  });
  expect(result.after.version).toBe(result.before.version + 1);
  expect(result.after.matches.every((m) => m.homeScore === 9)).toBe(true);
});

test("replaceMatches は試合IDが重複していたら拒否し、何も書き込まない", async () => {
  const result = await withStore((store) => {
    const before = store.read();
    const code = codeOf(() => store.replaceMatches([before.matches[0], before.matches[0]]));
    return { code, before, after: store.read() };
  });
  expect(result.code).toBe("INVALID_MATCHES");
  expect(result.after).toEqual(result.before);
});

test("reset は全試合を未開始に戻し、version を増やす", async () => {
  const result = await withStore((store) => {
    const before = store.read();
    store.patchMatch(before.matches[0].id, { status: "FINISHED", homeScore: 2 });
    return { before, after: store.reset() };
  });
  expect(result.after.version).toBe(result.before.version + 2);
  expect(result.after.matches.every((m) => m.status === "SCHEDULED" && m.homeScore === 0)).toBe(
    true,
  );
});

test("randomResults: ステージごとに終わらせ、PK・得点者も入れ、2回目は何もしない", async () => {
  await withStore((store) => {
    store.read();
    // 毎回同じ結果になる乱数。
    let seed = 7;
    const random = () => {
      seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
      return seed / 2_147_483_648;
    };
    const players = (teamId: string) => [
      { id: `${teamId}-p1`, name: `${teamId} One`, backNumber: 1 },
      { id: `${teamId}-p2`, name: `${teamId} Two`, backNumber: 2 },
    ];
    const group = store.randomResults("GROUP", players, random);
    expect(group.filled).toBe(80);
    expect(
      group.state.matches.filter((m) => m.stage === "GROUP").every((m) => m.status === "FINISHED"),
    ).toBe(true);
    expect(store.randomResults("GROUP", players, random).filled).toBe(0);

    for (const stage of ["R16", "QF", "SF", "FINAL"] as const) {
      const before = store.read().matches.filter((m) => m.stage === stage);
      const ready = before.filter((m) => m.homeTeamId !== "TBD" && m.awayTeamId !== "TBD");
      const { state, filled } = store.randomResults(stage, players, random);
      expect(filled).toBe(ready.length);
      for (const match of state.matches.filter((m) => ready.some((r) => r.id === m.id))) {
        expect(match.status).toBe("FINISHED");
        if (match.homeScore === match.awayScore) {
          expect(match.isPenaltyShootout).toBe(true);
          expect(match.penaltyHomeScore).not.toBe(match.penaltyAwayScore);
        }
        if (stage !== "R16") {
          const goals = state.goals!.filter((goal) => goal.matchId === match.id);
          expect(goals.filter((goal) => goal.teamId === match.homeTeamId)).toHaveLength(
            match.homeScore,
          );
          expect(goals.filter((goal) => goal.teamId === match.awayTeamId)).toHaveLength(
            match.awayScore,
          );
          expect(goals.every((goal) => goal.playerName?.startsWith(goal.teamId))).toBe(true);
        }
      }
    }
    // R16 は得点者を記録しない。
    const r16Ids = new Set(
      store
        .read()
        .matches.filter((m) => m.stage === "R16")
        .map((m) => m.id),
    );
    expect(store.read().goals!.some((goal) => r16Ids.has(goal.matchId))).toBe(false);
  });
});
