import { générerConfigÆgir } from "@constl/utils-tests";
const configÆgir = await générerConfigÆgir()
configÆgir.test.browser.config.buildConfig.external.push(
    "@lassi-js/kili",
  );
export default configÆgir;
