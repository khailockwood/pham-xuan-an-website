import { LegalPage } from "@/components/LegalPage";
import { privacyDek, privacySections, privacyTitle } from "@/content/legal";

const Privacy = () => <LegalPage title={privacyTitle} dek={privacyDek} sections={privacySections} />;

export default Privacy;
