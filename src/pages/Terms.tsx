import { LegalPage } from "@/components/LegalPage";
import { termsDek, termsSections, termsTitle } from "@/content/legal";

const Terms = () => <LegalPage title={termsTitle} dek={termsDek} sections={termsSections} />;

export default Terms;
