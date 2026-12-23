module.exports = {
  async onSuccess({utils}) {
    if (process.env.CONTEXT !== 'production') return;
    const {URL,DEPLOY_ID} = process.env;
    if (!URL || !DEPLOY_ID) {
      utils.build.failBuild('Live smoke tests require the production URL and deploy ID.');
      return;
    }
    process.env.LIVE_BASE_URL = URL;
    process.env.LIVE_EXPECTED_DEPLOY_ID = DEPLOY_ID;
    try {
      await utils.run.command('npx playwright install chromium --only-shell');
      await utils.run.command('npm run test:smoke');
      utils.status.show({title:'Live TaxHub smoke tests passed',summary:'Production UI, Open Exchange Rates, translation and chatbot passed.'});
    } catch (error) {
      utils.build.failBuild('TaxHub production smoke tests failed. See the Playwright output in this deployment log.',{error});
    }
  }
};
