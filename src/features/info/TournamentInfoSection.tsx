import { pickText } from "../home/content";
import { InfoFields, SectionEditor } from "../home/HomeContentEditors";
import { useI18n } from "../../i18n/useI18n";
import type { HomeContent } from "../../types";

/** Home の下の「Competition Information」と「Contact」。Super Admin は Edit で直せる。 */
export function TournamentInfoSection({
  info,
  editable,
}: {
  info: HomeContent["info"];
  editable: boolean;
}) {
  const { lang, t } = useI18n();
  const view = (
    <>
      <dl className="info-facts">
        <dt>{t("info.date")}</dt>
        <dd>{pickText(info.date, lang)}</dd>
        <dt>{t("info.time")}</dt>
        <dd>{pickText(info.time, lang)}</dd>
        <dt>{t("info.venue")}</dt>
        <dd>{pickText(info.venueName, lang)}</dd>
        <dt>{t("info.address")}</dt>
        <dd>{pickText(info.address, lang)}</dd>
        <dt>{t("info.addressJa")}</dt>
        <dd lang="ja">{info.addressJa}</dd>
      </dl>
      <a className="primary-button info-map" href={info.mapUrl} target="_blank" rel="noopener">
        {t("info.map")}
      </a>

      <h3 className="info-subtitle">{t("info.contact")}</h3>
      <div className="social-links">
        <a
          className="outline-button social-link"
          href={info.facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Facebook
        </a>
      </div>
    </>
  );
  return (
    <section className="overview-section info-section" id="tournament-info">
      <div className="section-heading">
        <h2>{t("info.title")}</h2>
      </div>
      {editable ? (
        <SectionEditor section="info" value={info} view={view}>
          {(draft, setDraft) => <InfoFields draft={draft} setDraft={setDraft} />}
        </SectionEditor>
      ) : (
        view
      )}
    </section>
  );
}
