const taxHubLoadedFeatures = new Set();
const taxHubFeatureRequests = new Map();

function loadTaxHubFeature(name) {
  if (taxHubFeatureRequests.has(name)) return taxHubFeatureRequests.get(name);
  const {url,needs} = taxHubFeatures[name];
  const result = Promise.all(needs.map(loadTaxHubFeature)).then(() => new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = url;
    function failed() {
      script.remove();
      reject(new Error(`Could not load the ${name} feature`));
    }
    script.onload = () => taxHubLoadedFeatures.has(name) ? resolve() : failed();
    script.onerror = failed;
    document.head.append(script);
  })).catch(error => {
    taxHubFeatureRequests.delete(name);
    throw error;
  });
  taxHubFeatureRequests.set(name,result);
  return result;
}
