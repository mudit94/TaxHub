// Public statistical benchmarks, expressed in local currency and dated to the source period.
const livingCostSources = {
  ukRent: ['ONS Price Index of Private Rents (October 2026)', 'https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/priceindexofprivaterentsukmonthlypricestatistics'],
  ukSpending: ['ONS Family spending, table A23 (FYE 2025)', 'https://www.ons.gov.uk/peoplepopulationandcommunity/personalandhouseholdfinances/expenditure/datasets/familyspendingworkbook2expenditurebyincome'],
  ukHousing: ['ONS Housing expenditure, table 2.7 (FYE 2025)', 'https://www.ons.gov.uk/peoplepopulationandcommunity/personalandhouseholdfinances/expenditure/datasets/familyspendingworkbook5expenditureonhousing'],
  us: ['US Bureau of Labor Statistics Consumer Expenditure Survey', 'https://www.bls.gov/regions/midwest/data/ConsumerExpenditures_SelectedAreas_Table.htm'],
  india: ['India HCES 2023–24, Statement 3U (MoSPI)', 'https://www.mospi.gov.in/sites/default/files/publication_reports/Final_Report_HCES_2023-24L.pdf'],
  canada: ['Statistics Canada, Survey of Household Spending, table 11-10-0222-01', 'https://doi.org/10.25318/1110022201-eng'],
  canadaRent: ['CMHC 2025 Rental Market Report, turnover rents', 'https://www.cmhc-schl.gc.ca/professionals/housing-markets-data-and-research/market-reports/rental-market-reports-major-centres?selected=halifaxDiv'],
  singapore: ['Singapore Department of Statistics, Household Expenditure Survey 2023', 'https://www.singstat.gov.sg/find-data/explore-data-themes/households/household-expenditure'],
  singaporeRent: ['HDB quarterly median rents by town and flat type', 'https://data.gov.sg/datasets/d_23000a00c52996c55106084ed0339566/view']
};

// ONS A23 and 2.7 weekly: food, restaurants/hotels, transport, communication,
// recreation, miscellaneous, clothing, household goods, housing/fuel, net rent, council tax.
const ukHouseholdSpending = {
  1: [40.3,27.1,54.3,14.8,40.4,27.9,10.5,28.1,114,66.6,21.4],
  2: [73.2,70.1,115.1,23.1,100.9,55.4,19.9,48.6,132.5,70.5,36.6],
  3: [81.6,49.9,120.4,24.1,93.3,61.1,22.8,48.6],
  4: [98.3,56.4,133.1,27.2,116.8,57.7,25.7,55.4]
};

// BLS annual expenditure, 2023–24 metropolitan and 2025 national.
// [owned dwelling, rented dwelling, utilities, food, transport, health, entertainment,
// education, miscellaneous, apparel, personal care, operations, supplies, furnishings].
const usLivingCosts = {
  'United States': [9988,6272,4931,10633,13492,6470,4084,1583,1335,2010,986,2034,844,2355],
  'New York': [12504,9534,4937,11712,12483,6045,3239,2674,1294,3040,1163,2251,754,2162],
  'Philadelphia': [12043,5325,5338,12076,13017,6535,4097,2891,1149,2252,1040,2368,1179,2516],
  'Boston': [13554,7789,5174,13515,14525,7464,4140,4453,960,2659,1339,3443,1397,3070],
  'Chicago': [11553,4025,4556,11715,12941,7114,4684,2962,1171,2865,1123,1978,1039,2776],
  'Detroit': [8749,3721,4560,9065,12503,5542,3311,1375,1262,1801,969,1686,662,2164],
  'Minneapolis-St. Paul': [11730,5403,4714,11331,15726,7654,5657,2791,1546,2944,1259,2126,894,3832],
  'St. Louis': [7952,3449,4620,10695,13425,6442,4368,1418,1299,1725,974,2277,767,2539],
  'Washington, DC': [13610,6839,5064,12910,17149,8275,5129,3314,2092,3566,1627,3106,998,3178],
  'Baltimore': [9722,6993,4565,13596,16207,6048,4559,2518,935,2591,1217,2334,1374,2962],
  'Atlanta': [8420,6889,4881,9960,13596,6255,3389,1863,1558,3175,1266,2529,1067,2539],
  'Miami': [6895,10854,3810,7395,11540,4467,2221,493,580,1561,679,1594,595,1486],
  'Dallas-Fort Worth': [9249,7007,5362,9711,15248,6536,2945,1257,835,2208,1282,1825,795,2469],
  'Houston': [10232,6930,5034,10469,16931,5692,5245,918,1349,2157,1074,2126,855,2346],
  'Tampa': [9792,6830,4224,8613,12763,5756,4756,852,946,1278,756,1469,814,4090],
  'Los Angeles': [10371,10530,4917,11858,14497,5906,3441,1767,1762,2565,1155,2243,777,2694],
  'San Francisco': [14903,12277,4677,14677,17692,6914,4600,3353,1852,3035,1324,3919,776,3336],
  'San Diego': [14912,10629,5443,12143,19624,7435,4111,2660,1657,2290,1347,3281,940,3643],
  'Seattle': [13483,9750,4762,13648,16452,6750,5705,2786,2604,2083,1382,3069,972,3859],
  'Phoenix': [10355,6493,5166,10210,17496,7064,4379,1275,2166,1849,1259,2844,826,3117],
  'Denver': [14517,7026,4702,11893,17489,7608,7021,1670,1576,2090,1463,2061,906,3028],
  'Honolulu': [11321,9184,5156,14170,11844,5879,2739,1560,1447,2229,1135,1855,836,2566],
  'Anchorage': [8784,9979,4591,11955,14618,7441,4232,1217,1783,2229,996,1868,988,2675]
};

// MoSPI HCES Statement 3U: 30-day urban per-person spending without imputation.
// [food, fuel/light, transport, medical inpatient, medical outpatient, entertainment,
// education, toiletries, household consumables, clothing, footwear, services, durables].
// Rent is excluded because the survey average includes non-renters and is not a market rent.
const indianLivingCosts = {
  'Urban India': [2776.46,391.18,592.05,137.01,272.35,124.21,417.58,212.51,147.49,335.95,60.27,400.07,480.88],
  'Delhi': [3376.75,431.52,698.48,41.88,249.29,155.64,370.09,281.65,168.36,380.06,64.35,612.34,828.23],
  'Karnataka': [3041.91,344.73,673.54,161.71,240.82,146.46,508.44,243.33,195.16,315.29,58.93,404.46,507.50],
  'Maharashtra': [2660.75,466.20,600.80,191.22,261.77,126.79,509.05,239.20,147.57,333.79,62.56,507.35,450.11],
  'Gujarat': [3112.17,446.23,676.28,184.86,192.37,134.55,448.91,223.37,146.12,353.31,60.91,351.84,349.86],
  'Haryana': [3479.95,489.09,683.52,114.90,246.26,153.53,390.11,253.81,179.33,473.31,118.29,551.81,480.94],
  'Kerala': [2844.76,415.95,814.97,283.72,428.30,153.86,331.54,166.54,118.95,310.82,57.86,553.25,887.20],
  'Tamil Nadu': [3149.31,332.12,809.58,174.27,300.03,141.40,473.64,220.76,179.52,319.82,50.25,420.80,608.38],
  'Telangana': [3397.30,290.97,739.47,146.97,279.72,199.32,713.89,239.83,156.39,361.15,57.27,532.32,603.66],
  'Uttar Pradesh': [2232.06,363.30,411.05,94.34,240.80,106.83,328.83,166.63,129.73,296.14,50.99,296.44,354.85],
  'West Bengal': [2550.33,390.98,327.27,106.95,371.45,93.69,332.94,186.19,112.91,325.93,45.69,276.11,318.21],
  'Rajasthan': [2522.96,461.17,630.38,102.23,232.46,65.71,491.84,187.94,137.47,338.03,66.85,403.08,521.07],
  'Madhya Pradesh': [2107.02,304.09,513.64,97.65,224.85,109.35,379.67,198.57,130.29,303.11,58.05,288.83,415.03],
  'Andhra Pradesh': [2831.72,356.73,605.01,117.24,335.38,143.13,402.77,192.38,172.17,315.40,48.10,343.84,536.20],
  'Chandigarh': [5001.01,559,1237.63,43.06,547.31,193.21,591.87,429.88,238.29,908.04,202.88,1272.75,875.75],
  'Punjab': [3039.56,553.01,629.27,177.09,373.70,106.89,409.56,268.08,154.52,419.13,110.47,406.87,372.20],
  'Goa': [4662.26,417.56,964.24,129.80,387.70,176.69,168.01,301.25,257.64,438.72,79.48,422.28,673.53]
};

const livingCostIndiaCities = {
  'New Delhi':'Delhi', Mumbai:'Maharashtra', Bombay:'Maharashtra', Pune:'Maharashtra', Nagpur:'Maharashtra', Thane:'Maharashtra', Nashik:'Maharashtra',
  Bengaluru:'Karnataka', Bangalore:'Karnataka', Mysuru:'Karnataka', Mysore:'Karnataka', Mangaluru:'Karnataka',
  Hyderabad:'Telangana', Secunderabad:'Telangana', Chennai:'Tamil Nadu', Coimbatore:'Tamil Nadu', Madurai:'Tamil Nadu',
  Ahmedabad:'Gujarat', Surat:'Gujarat', Vadodara:'Gujarat', Rajkot:'Gujarat', Gurugram:'Haryana', Gurgaon:'Haryana', Faridabad:'Haryana',
  Kochi:'Kerala', Cochin:'Kerala', Thiruvananthapuram:'Kerala', Trivandrum:'Kerala', Kozhikode:'Kerala',
  Noida:'Uttar Pradesh', Ghaziabad:'Uttar Pradesh', Lucknow:'Uttar Pradesh', Kanpur:'Uttar Pradesh', Varanasi:'Uttar Pradesh',
  Kolkata:'West Bengal', Calcutta:'West Bengal', Jaipur:'Rajasthan', Jodhpur:'Rajasthan', Udaipur:'Rajasthan', Indore:'Madhya Pradesh', Bhopal:'Madhya Pradesh',
  Visakhapatnam:'Andhra Pradesh', Vijayawada:'Andhra Pradesh', Chandigarh:'Chandigarh', Ludhiana:'Punjab', Amritsar:'Punjab', Panaji:'Goa'
};
const livingCostUkAliases = {Edinburgh:'Lothian', Glasgow:'Greater Glasgow', Bristol:'Bristol, City of', Newcastle:'Newcastle upon Tyne'};
const livingCostUsAliases = {NYC:'New York', 'New York City':'New York', Manhattan:'New York', Brooklyn:'New York', Dallas:'Dallas-Fort Worth', 'Fort Worth':'Dallas-Fort Worth', Minneapolis:'Minneapolis-St. Paul', 'Saint Louis':'St. Louis', 'Washington DC':'Washington, DC', Washington:'Washington, DC'};
// StatCan 2023 annual household expenditures: rented quarters, mortgage, utilities, communication,
// food, transport, health, recreation, education, childcare, misc, clothes, personal care, operations, furnishings.
const canadianLivingCosts = {
  Canada:[5247,7966,2907,3425,11933,12019,3060,5175,1658,377,1698,2716,1840,5970,3386],
  'British Columbia':[6846,9750,2444,3547,12188,12566,3119,5977,2130,440,1887,2558,1966,6132,3375],
  Alberta:[4758,8300,4459,3842,13999,14095,3271,5641,1954,531,1759,2874,2490,6551,3718],
  Ontario:[5669,10110,3193,3594,11716,11927,3127,5153,2021,385,1909,3086,1714,6353,3449],
  Quebec:[4736,5112,1851,2949,11111,10855,2848,4876,993,283,1422,2468,1726,5059,3244],
  'Nova Scotia':[4422,4709,3353,3359,10683,11359,2717,4469,1237,248,1403,2100,1701,5830,3022],
  Manitoba:[4149,5764,2629,3364,12685,11952,3262,4662,1237,330,1429,2319,1831,5814,3208],
  Saskatchewan:[3755,5620,3507,3299,12707,12871,3277,4512,1157,390,1337,2066,1819,5958,3054],
  'New Brunswick':[2991,4086,3338,3294,11200,11830,3048,4555,967,420,1266,2133,1530,6021,3530],
  'Newfoundland and Labrador':[2539,4230,3468,3354,13323,13131,2675,4672,770,246,1223,2157,1734,5818,3356],
  'Prince Edward Island':[3758,4420,3542,3579,12121,11076,2630,4339,985,281,1531,2001,1570,6304,3039]
};
// CMHC October 2025 average turnover rent, two-bedroom purpose-built apartment.
const canadianLivingCities = {Vancouver:['British Columbia',2696], Edmonton:['Alberta',1600], Calgary:['Alberta',1836], Toronto:['Ontario',2547], Ottawa:['Ontario',2155], Montreal:['Quebec',1644], Halifax:['Nova Scotia',2058], Winnipeg:['Manitoba'], Regina:['Saskatchewan'], Saskatoon:['Saskatchewan'], Fredericton:['New Brunswick'], 'St. John’s':['Newfoundland and Labrador'], Charlottetown:['Prince Edward Island']};
const livingCostNormalize = value => String(value || '').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();

function livingCostMatch(names,value) {
  const normalized = livingCostNormalize(value);
  return names.find(name => livingCostNormalize(name) === normalized);
}

function livingCostCityOptions(code) {
  if (code === 'GB') return [...new Set([...ukPublicRentData.map(row => row[1]),...Object.keys(livingCostUkAliases)])].sort();
  if (code === 'US') return [...new Set([...Object.keys(usLivingCosts),...Object.keys(livingCostUsAliases)])].sort();
  if (code === 'IN') return [...new Set([...Object.keys(indianLivingCosts),...Object.keys(livingCostIndiaCities)])].sort();
  if (code === 'CA') return [...Object.keys(canadianLivingCities),...Object.keys(canadianLivingCosts)].sort();
  if (code === 'SG') return ['Singapore',...Object.keys(singaporePublicRentData)];
  return [];
}

function livingCostEstimate(code,city,members = 1,bedrooms = 1) {
  const monthly = values => Object.fromEntries(Object.entries(values).map(([key,value]) => [key,Math.round(value * 100) / 100]));
  if (code === 'GB') {
    const alias = livingCostMatch(Object.keys(livingCostUkAliases),city);
    const area = alias ? livingCostUkAliases[alias] : city;
    const rent = ukPublicRentData.find(row => livingCostNormalize(row[1]) === livingCostNormalize(area));
    const selected = rent || ukPublicRentData.find(row => row[0] === 'K02000001');
    const profile = ukHouseholdSpending[members] || ukHouseholdSpending[1];
    const [food,dining,transport,communication,entertainment,misc,clothes,goods,housing,netRent,council] = profile;
    const week = 52/12;
    const expenses = {groceries:(food+dining)*week,transport:transport*week,entertainment:entertainment*week,miscellaneous:(misc+clothes)*week,other:goods*week};
    if (Number.isFinite(housing)) expenses.utilities = (housing-netRent+council+communication)*week;
    const bedroomIndex = Math.min(4,Math.max(1,Number(bedrooms) || 1));
    if (Number.isFinite(selected[3+bedroomIndex])) expenses.rent = selected[3+bedroomIndex];
    else if (Number.isFinite(selected[3])) expenses.rent = selected[3];
    return {currency:'GBP',location:selected[1],scope:rent && selected[0] !== 'K02000001' ? 'Local or regional rent plus UK household spending' : 'UK national fallback',period:'Rent: October 2026; other costs: FYE March 2025',expenses:monthly(expenses),sources:[livingCostSources.ukRent,livingCostSources.ukSpending,livingCostSources.ukHousing],
      note:'Rent uses the selected bedroom count where published, otherwise the all-bedroom average. Other costs are UK household survey averages. Food includes restaurants and hotels. Health, education and missing utilities require manual entry. Utilities include non-rent housing costs, council tax and communications.'};
  }
  if (code === 'US') {
    const alias = livingCostMatch(Object.keys(livingCostUsAliases),city);
    const cityName = alias ? livingCostUsAliases[alias] : livingCostMatch(Object.keys(usLivingCosts),city);
    const location = cityName || 'United States';
    const [owned,rented,utilities,food,transport,health,entertainment,education,misc,clothes,care,operations,supplies,furnishings] = usLivingCosts[location];
    return {currency:'USD',location,scope:location === 'United States' ? 'US national household fallback' : 'Metropolitan household expenditure',period:location === 'United States' ? '2025' : '2023–2024',
      expenses:monthly({rent:(owned+rented)/12,utilities:utilities/12,groceries:food/12,transport:transport/12,healthcare:health/12,entertainment:entertainment/12,childcare:education/12,miscellaneous:(misc+clothes+care)/12,other:(operations+supplies+furnishings)/12}),sources:[livingCostSources.us],
      note:'Reference spending is an average household, across different household sizes and tenure types. Housing is observed owned and rented dwelling expenditure, not a market rent or full mortgage payment. Education is included and childcare may be part of other household costs. Adjust to your household and avoid duplicating payroll deductions.'};
  }
  if (code === 'IN') {
    const alias = livingCostMatch(Object.keys(livingCostIndiaCities),city);
    const region = alias ? livingCostIndiaCities[alias] : livingCostMatch(Object.keys(indianLivingCosts),city);
    const location = region || 'Urban India';
    const [food,fuel,transport,inpatient,outpatient,entertainment,education,toiletries,supplies,clothes,footwear,services,durables] = indianLivingCosts[location];
    const size = Math.min(4,Math.max(1,Number(members)||1));
    return {currency:'INR',location,scope:location === 'Urban India' ? 'Urban India national fallback' : 'State/UT urban spending fallback',period:'August 2023 – July 2024',expenses:monthly({groceries:food*size,utilities:fuel*size,transport:transport*size,healthcare:(inpatient+outpatient)*size,entertainment:entertainment*size,childcare:education*size,miscellaneous:(toiletries+clothes+footwear)*size,other:(supplies+services+durables)*size}),sources:[livingCostSources.india],
      note:'Urban per-person spending in the indicated state or nationally, multiplied by household size. Enter your actual rent or mortgage separately. Utilities cover fuel and light; add internet and other bills as needed.'};
  }
  if (code === 'CA') {
    const cityName = livingCostMatch(Object.keys(canadianLivingCities),city);
    const [province,cityRent] = canadianLivingCities[cityName] || [livingCostMatch(Object.keys(canadianLivingCosts),city) || 'Canada'];
    const [rented,mortgage,utilities,communications,food,transport,health,entertainment,education,childcare,misc,clothes,care,operations,furnishings] = canadianLivingCosts[province];
    const expenses = {rent:Number.isFinite(cityRent) ? cityRent : (rented+mortgage)/12,utilities:(utilities+communications)/12,groceries:food/12,transport:transport/12,healthcare:health/12,entertainment:entertainment/12,childcare:(education+childcare)/12,miscellaneous:(misc+clothes+care)/12,other:(operations-communications-childcare+furnishings)/12};
    return {currency:'CAD',location:cityName ? `${cityName}, ${province}` : province,scope:cityRent ? 'City rent plus provincial household spending' : 'Provincial or national household fallback',period:cityRent ? 'Rent: October 2025; other costs: 2023' : '2023',expenses:monthly(expenses),sources:cityRent ? [livingCostSources.canadaRent,livingCostSources.canada] : [livingCostSources.canada],note:'City rent, when available, is the average for newly rented two-bedroom purpose-built apartments. Other costs use the provincial household survey. Fallback housing reflects average rent and mortgage expenditure among all households. Adjust according to your property and household.'};
  }
  if (code === 'SG') {
    const town = livingCostMatch(Object.keys(singaporePublicRentData),city);
    const index = Math.min(4,Math.max(1,Number(bedrooms) || 1)) - 1;
    const published = Object.values(singaporePublicRentData).map(row => row[index]).filter(Number.isFinite).sort((a,b) => a-b);
    const middle = Math.floor(published.length / 2);
    const rent = town ? singaporePublicRentData[town][index] : (published[middle] + published[Math.floor((published.length - 1)/2)])/2;
    const expenses = {groceries:1422,transport:951,healthcare:474,entertainment:335,childcare:404,miscellaneous:470,other:385};
    if (Number.isFinite(rent)) expenses.rent = rent;
    return {currency:'SGD',location:town || 'Singapore',scope:town ? 'HDB town rent plus city-state household spending' : 'Median of available HDB town rents plus city-state spending',period:'Rent: Q3 2026; other costs: 2023',expenses,sources:[livingCostSources.singapore,livingCostSources.singaporeRent],note:'Rent uses the selected HDB flat type and town where published. The Singapore-wide reference is an unweighted median of published town medians. Enter actual rent if unavailable or for private housing. Other costs are resident-household averages; enter your own utilities and communications.'};
  }
  return null;
}
