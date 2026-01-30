// Comprehensive Stock Database - 1500+ Stocks from US & Indian Markets
// This file contains curated stocks from major indices for optimal performance

// Helper function to generate realistic mock data
const generateStockData = (symbol, name, basePrice, sector = 'Technology', marketCap = null) => ({
    symbol,
    name,
    price: basePrice,
    change: Number((Math.random() * 10 - 5).toFixed(2)),
    changePercent: Number((Math.random() * 5 - 2.5).toFixed(2)),
    volume: `${(Math.random() * 100 + 1).toFixed(1)}M`,
    marketCap: marketCap || (basePrice > 500 ? `${(Math.random() * 2 + 0.5).toFixed(1)}T` : `${(Math.random() * 500 + 10).toFixed(0)}B`),
    sector
});

// ==================== US STOCKS ====================

// S&P 500 - Top 500 US Companies
export const SP500_STOCKS = [
    // Technology - Mega Cap (with real market caps)
    generateStockData('AAPL', 'Apple Inc.', 235.40, 'Technology', '3.6T'),
    generateStockData('MSFT', 'Microsoft Corp.', 430.00, 'Technology', '3.2T'),
    generateStockData('NVDA', 'NVIDIA Corp.', 145.18, 'Technology', '3.5T'),
    generateStockData('GOOGL', 'Alphabet Inc. Class A', 178.90, 'Technology', '2.2T'),
    generateStockData('GOOG', 'Alphabet Inc. Class C', 180.20, 'Technology', '2.2T'),
    generateStockData('META', 'Meta Platforms Inc.', 585.60, 'Technology', '1.5T'),
    generateStockData('AMZN', 'Amazon.com Inc.', 185.20, 'Technology', '2.0T'),
    generateStockData('TSLA', 'Tesla Inc.', 342.50, 'Automotive', '1.1T'),

    // Technology - Semiconductors
    generateStockData('AMD', 'Advanced Micro Devices', 165.25, 'Technology', '268B'),
    generateStockData('INTC', 'Intel Corp.', 42.85, 'Technology', '180B'),
    generateStockData('QCOM', 'Qualcomm Inc.', 168.50, 'Technology', '188B'),
    generateStockData('AVGO', 'Broadcom Inc.', 1425.30, 'Technology', '780B'),
    generateStockData('TXN', 'Texas Instruments', 195.40, 'Technology', '178B'),
    generateStockData('MU', 'Micron Technology', 98.75, 'Technology', '108B'),
    generateStockData('AMAT', 'Applied Materials', 215.60, 'Technology', '185B'),
    generateStockData('LRCX', 'Lam Research', 98.30, 'Technology', '130B'),
    generateStockData('KLAC', 'KLA Corp.', 685.40, 'Technology', '95B'),
    generateStockData('MCHP', 'Microchip Technology', 88.50, 'Technology', '48B'),
    generateStockData('NXPI', 'NXP Semiconductors', 245.80, 'Technology', '62B'),

    // Technology - Software & Cloud
    generateStockData('ORCL', 'Oracle Corp.', 142.60, 'Technology', '395B'),
    generateStockData('CRM', 'Salesforce Inc.', 285.90, 'Technology', '280B'),
    generateStockData('ADBE', 'Adobe Inc.', 548.20, 'Technology', '245B'),
    generateStockData('NOW', 'ServiceNow Inc.', 825.40, 'Technology', '170B'),
    generateStockData('SNOW', 'Snowflake Inc.', 165.30, 'Technology', '52B'),
    generateStockData('WDAY', 'Workday Inc.', 258.90, 'Technology', '68B'),
    generateStockData('PANW', 'Palo Alto Networks', 385.60, 'Technology', '120B'),
    generateStockData('CRWD', 'CrowdStrike Holdings', 298.40, 'Technology', '72B'),
    generateStockData('ZS', 'Zscaler Inc.', 218.50, 'Technology', '32B'),
    generateStockData('DDOG', 'Datadog Inc.', 128.90, 'Technology', '42B'),
    generateStockData('NET', 'Cloudflare Inc.', 98.60, 'Technology', '32B'),
    generateStockData('TEAM', 'Atlassian Corp.', 245.30, 'Technology', '62B'),
    generateStockData('PLTR', 'Palantir Technologies', 38.50, 'Technology', '82B'),
    generateStockData('INTU', 'Intuit Inc.', 685.20, 'Technology', '192B'),
    generateStockData('ANSS', 'ANSYS Inc.', 348.90, 'Technology', '30B'),
    generateStockData('CDNS', 'Cadence Design Systems', 298.40, 'Technology', '82B'),
    generateStockData('SNPS', 'Synopsys Inc.', 585.60, 'Technology', '82B'),

    // Finance - Banks
    generateStockData('JPM', 'JPMorgan Chase & Co.', 215.80, 'Finance', '625B'),
    generateStockData('BAC', 'Bank of America Corp.', 42.35, 'Finance', '335B'),
    generateStockData('WFC', 'Wells Fargo & Co.', 58.90, 'Finance', '215B'),
    generateStockData('C', 'Citigroup Inc.', 68.50, 'Finance', '135B'),
    generateStockData('GS', 'Goldman Sachs Group', 485.60, 'Finance', '165B'),
    generateStockData('MS', 'Morgan Stanley', 118.40, 'Finance', '175B'),
    generateStockData('USB', 'U.S. Bancorp', 52.30, 'Finance', '78B'),
    generateStockData('PNC', 'PNC Financial Services', 185.60, 'Finance', '75B'),
    generateStockData('TFC', 'Truist Financial Corp.', 45.80, 'Finance', '58B'),
    generateStockData('SCHW', 'Charles Schwab Corp.', 78.90, 'Finance', '145B'),
    generateStockData('BK', 'Bank of New York Mellon', 68.40, 'Finance', '52B'),
    generateStockData('AXP', 'American Express Co.', 285.60, 'Finance', '175B'),
    generateStockData('COF', 'Capital One Financial', 158.90, 'Finance', '62B'),

    // Finance - Payments & Fintech
    generateStockData('V', 'Visa Inc.', 295.70, 'Finance', '625B'),
    generateStockData('MA', 'Mastercard Inc.', 485.30, 'Finance', '465B'),
    generateStockData('PYPL', 'PayPal Holdings Inc.', 78.50, 'Finance', '85B'),
    generateStockData('SQ', 'Block Inc.', 78.90, 'Finance', '48B'),
    generateStockData('COIN', 'Coinbase Global Inc.', 248.50, 'Finance', '62B'),
    generateStockData('SOFI', 'SoFi Technologies', 12.85, 'Finance', '12B'),
    generateStockData('AFRM', 'Affirm Holdings', 48.60, 'Finance', '14B'),

    // Healthcare - Pharma
    generateStockData('JNJ', 'Johnson & Johnson', 158.90, 'Healthcare', '385B'),
    generateStockData('PFE', 'Pfizer Inc.', 28.45, 'Healthcare', '158B'),
    generateStockData('ABBV', 'AbbVie Inc.', 182.30, 'Healthcare', '325B'),
    generateStockData('MRK', 'Merck & Co. Inc.', 108.75, 'Healthcare', '275B'),
    generateStockData('LLY', 'Eli Lilly and Co.', 785.60, 'Healthcare', '745B'),
    generateStockData('BMY', 'Bristol-Myers Squibb', 58.90, 'Healthcare', '118B'),
    generateStockData('AMGN', 'Amgen Inc.', 298.40, 'Healthcare', '158B'),
    generateStockData('GILD', 'Gilead Sciences Inc.', 88.30, 'Healthcare', '108B'),
    generateStockData('REGN', 'Regeneron Pharmaceuticals', 985.60, 'Healthcare', '118B'),
    generateStockData('VRTX', 'Vertex Pharmaceuticals', 458.90, 'Healthcare', '118B'),
    generateStockData('BIIB', 'Biogen Inc.', 218.50, 'Healthcare', '32B'),
    generateStockData('MRNA', 'Moderna Inc.', 68.40, 'Healthcare', '28B'),

    // Healthcare - Medical Devices & Services
    generateStockData('UNH', 'UnitedHealth Group', 548.90, 'Healthcare', '515B'),
    generateStockData('TMO', 'Thermo Fisher Scientific', 565.40, 'Healthcare', '215B'),
    generateStockData('ABT', 'Abbott Laboratories', 118.50, 'Healthcare', '205B'),
    generateStockData('DHR', 'Danaher Corp.', 258.90, 'Healthcare', '185B'),
    generateStockData('SYK', 'Stryker Corp.', 348.60, 'Healthcare', '132B'),
    generateStockData('BSX', 'Boston Scientific', 88.50, 'Healthcare', '128B'),
    generateStockData('MDT', 'Medtronic PLC', 88.90, 'Healthcare', '115B'),
    generateStockData('ISRG', 'Intuitive Surgical', 485.60, 'Healthcare', '165B'),
    generateStockData('ELV', 'Elevance Health', 485.30, 'Healthcare', '115B'),
    generateStockData('CI', 'Cigna Group', 358.90, 'Healthcare', '95B'),
    generateStockData('CVS', 'CVS Health Corp.', 78.50, 'Healthcare', '98B'),
    generateStockData('HUM', 'Humana Inc.', 285.60, 'Healthcare', '72B'),

    // Consumer - Retail
    generateStockData('WMT', 'Walmart Inc.', 78.90, 'Consumer', '625B'),
    generateStockData('HD', 'Home Depot Inc.', 385.20, 'Consumer', '385B'),
    generateStockData('COST', 'Costco Wholesale', 865.40, 'Consumer', '385B'),
    generateStockData('TGT', 'Target Corp.', 148.50, 'Consumer', '68B'),
    generateStockData('LOW', 'Lowe\'s Companies', 258.90, 'Consumer', '145B'),
    generateStockData('TJX', 'TJX Companies', 118.60, 'Consumer', '135B'),
    generateStockData('DG', 'Dollar General', 88.40, 'Consumer'),
    generateStockData('DLTR', 'Dollar Tree Inc.', 128.50, 'Consumer'),
    generateStockData('ROST', 'Ross Stores', 148.90, 'Consumer'),
    generateStockData('BBY', 'Best Buy Co.', 88.50, 'Consumer'),

    // Consumer - E-commerce & Internet
    generateStockData('BKNG', 'Booking Holdings', 4285.60, 'Consumer', '145B'),
    generateStockData('ABNB', 'Airbnb Inc.', 148.50, 'Consumer', '85B'),
    generateStockData('EBAY', 'eBay Inc.', 58.90, 'Consumer', '28B'),
    generateStockData('ETSY', 'Etsy Inc.', 78.40, 'Consumer', '8B'),

    // Consumer - Apparel & Luxury
    generateStockData('NKE', 'Nike Inc.', 78.45, 'Consumer', '115B'),
    generateStockData('LULU', 'Lululemon Athletica', 485.60, 'Consumer', '38B'),
    generateStockData('DECK', 'Deckers Outdoor', 985.40, 'Consumer', '24B'),
    generateStockData('UAA', 'Under Armour Class A', 8.50, 'Consumer', '3.5B'),

    // Consumer - Food & Beverage
    generateStockData('KO', 'Coca-Cola Co.', 62.85, 'Consumer', '265B'),
    generateStockData('PEP', 'PepsiCo Inc.', 168.40, 'Consumer', '225B'),
    generateStockData('MCD', 'McDonald\'s Corp.', 295.80, 'Consumer', '205B'),
    generateStockData('SBUX', 'Starbucks Corp.', 98.60, 'Consumer', '108B'),
    generateStockData('MDLZ', 'Mondelez International', 68.50, 'Consumer', '88B'),
    generateStockData('KHC', 'Kraft Heinz Co.', 38.90, 'Consumer', '38B'),
    generateStockData('GIS', 'General Mills', 68.40, 'Consumer', '38B'),
    generateStockData('K', 'Kellogg Co.', 58.90, 'Consumer', '18B'),
    generateStockData('HSY', 'Hershey Co.', 185.60, 'Consumer', '32B'),
    generateStockData('CMG', 'Chipotle Mexican Grill', 2685.40, 'Consumer', '78B'),
    generateStockData('YUM', 'Yum! Brands', 138.50, 'Consumer', '36B'),
    generateStockData('DPZ', 'Domino\'s Pizza', 485.60, 'Consumer', '14B'),

    // Consumer - Personal & Household
    generateStockData('PG', 'Procter & Gamble', 168.50, 'Consumer', '395B'),
    generateStockData('CL', 'Colgate-Palmolive', 88.90, 'Consumer', '78B'),
    generateStockData('KMB', 'Kimberly-Clark', 128.50, 'Consumer', '45B'),
    generateStockData('EL', 'Estee Lauder', 88.40, 'Consumer', '28B'),
    generateStockData('CLX', 'Clorox Co.', 148.50, 'Consumer', '18B'),

    // Energy
    generateStockData('XOM', 'Exxon Mobil Corp.', 118.50, 'Energy', '525B'),
    generateStockData('CVX', 'Chevron Corp.', 158.90, 'Energy', '265B'),
    generateStockData('COP', 'ConocoPhillips', 128.40, 'Energy', '125B'),
    generateStockData('SLB', 'Schlumberger NV', 58.90, 'Energy', '58B'),
    generateStockData('EOG', 'EOG Resources', 138.50, 'Energy', '72B'),
    generateStockData('MPC', 'Marathon Petroleum', 168.90, 'Energy', '58B'),
    generateStockData('PSX', 'Phillips 66', 148.50, 'Energy', '55B'),
    generateStockData('VLO', 'Valero Energy', 158.40, 'Energy', '45B'),
    generateStockData('OXY', 'Occidental Petroleum', 58.90, 'Energy', '48B'),
    generateStockData('HAL', 'Halliburton Co.', 38.50, 'Energy', '28B'),
    generateStockData('DVN', 'Devon Energy', 48.90, 'Energy', '24B'),
    generateStockData('FANG', 'Diamondback Energy', 168.50, 'Energy', '32B'),

    // Telecommunications & Media
    generateStockData('T', 'AT&T Inc.', 22.45, 'Telecom', '155B'),
    generateStockData('VZ', 'Verizon Communications', 42.80, 'Telecom', '175B'),
    generateStockData('TMUS', 'T-Mobile US', 168.50, 'Telecom', '235B'),
    generateStockData('DIS', 'Walt Disney Co.', 112.50, 'Media', '195B'),
    generateStockData('NFLX', 'Netflix Inc.', 685.40, 'Media', '345B'),
    generateStockData('CMCSA', 'Comcast Corp.', 48.50, 'Media', '165B'),
    generateStockData('CHTR', 'Charter Communications', 485.60, 'Media', '55B'),
    generateStockData('WBD', 'Warner Bros Discovery', 12.85, 'Media', '18B'),
    generateStockData('PARA', 'Paramount Global', 18.50, 'Media', '8B'),
    generateStockData('FOXA', 'Fox Corp. Class A', 38.90, 'Media', '18B'),
    generateStockData('LYV', 'Live Nation Entertainment', 118.50, 'Media', '24B'),

    // Industrial & Aerospace
    generateStockData('BA', 'Boeing Co.', 185.60, 'Industrial', '105B'),
    generateStockData('CAT', 'Caterpillar Inc.', 348.90, 'Industrial', '185B'),
    generateStockData('GE', 'General Electric', 168.50, 'Industrial', '195B'),
    generateStockData('HON', 'Honeywell International', 218.90, 'Industrial', '135B'),
    generateStockData('UPS', 'United Parcel Service', 158.50, 'Industrial', '115B'),
    generateStockData('RTX', 'RTX Corp.', 108.90, 'Industrial', '165B'),
    generateStockData('LMT', 'Lockheed Martin', 485.60, 'Industrial', '115B'),
    generateStockData('DE', 'Deere & Co.', 448.50, 'Industrial', '105B'),
    generateStockData('MMM', '3M Co.', 108.50, 'Industrial', '72B'),
    generateStockData('GD', 'General Dynamics', 285.60, 'Industrial', '78B'),
    generateStockData('NOC', 'Northrop Grumman', 485.90, 'Industrial', '72B'),
    generateStockData('FDX', 'FedEx Corp.', 285.40, 'Industrial', '68B'),
    generateStockData('EMR', 'Emerson Electric', 118.50, 'Industrial', '65B'),
    generateStockData('ETN', 'Eaton Corp.', 318.90, 'Industrial', '125B'),

    // Automotive
    generateStockData('F', 'Ford Motor Co.', 11.85, 'Automotive', '45B'),
    generateStockData('GM', 'General Motors', 48.90, 'Automotive', '55B'),
    generateStockData('RIVN', 'Rivian Automotive', 12.50, 'Automotive', '12B'),
    generateStockData('LCID', 'Lucid Group', 3.45, 'Automotive', '8B'),

    // Real Estate & REITs
    generateStockData('AMT', 'American Tower', 185.60, 'Real Estate', '95B'),
    generateStockData('PLD', 'Prologis Inc.', 118.50, 'Real Estate', '115B'),
    generateStockData('CCI', 'Crown Castle', 108.90, 'Real Estate', '45B'),
    generateStockData('EQIX', 'Equinix Inc.', 785.40, 'Real Estate', '78B'),
    generateStockData('PSA', 'Public Storage', 318.50, 'Real Estate'),
    generateStockData('SPG', 'Simon Property Group', 148.50, 'Real Estate', '55B'),
    generateStockData('O', 'Realty Income Corp.', 58.90, 'Real Estate', '48B'),
    generateStockData('WELL', 'Welltower Inc.', 118.50, 'Real Estate'),

    // Materials & Chemicals
    generateStockData('LIN', 'Linde PLC', 448.50, 'Materials', '220B'),
    generateStockData('APD', 'Air Products & Chemicals', 298.50, 'Materials'),
    generateStockData('SHW', 'Sherwin-Williams', 348.90, 'Materials', '95B'),
    generateStockData('FCX', 'Freeport-McMoRan', 48.50, 'Materials', '75B'),
    generateStockData('NEM', 'Newmont Corp.', 38.90, 'Materials', '45B'),
    generateStockData('DOW', 'Dow Inc.', 58.40, 'Materials', '38B'),
    generateStockData('DD', 'DuPont de Nemours', 78.90, 'Materials'),
    generateStockData('ECL', 'Ecolab Inc.', 218.50, 'Materials'),

    // Utilities
    generateStockData('NEE', 'NextEra Energy', 78.50, 'Utilities', '160B'),
    generateStockData('DUK', 'Duke Energy', 108.90, 'Utilities', '85B'),
    generateStockData('SO', 'Southern Co.', 78.40, 'Utilities', '95B'),
    generateStockData('D', 'Dominion Energy', 52.30, 'Utilities', '42B'),
    generateStockData('AEP', 'American Electric Power', 98.50, 'Utilities'),
    generateStockData('EXC', 'Exelon Corp.', 42.50, 'Utilities'),
    generateStockData('SRE', 'Sempra Energy', 88.50, 'Utilities'),
    generateStockData('XEL', 'Xcel Energy', 68.90, 'Utilities'),
];

// Additional NASDAQ-100 stocks not in S&P 500
export const NASDAQ_ADDITIONAL = [
    generateStockData('ASML', 'ASML Holding NV', 785.60, 'Technology'),
    generateStockData('AZN', 'AstraZeneca PLC', 68.50, 'Healthcare'),
    generateStockData('MELI', 'MercadoLibre Inc.', 1685.40, 'Consumer'),
    generateStockData('LRCX', 'Lam Research', 98.30, 'Technology'),
    generateStockData('MNST', 'Monster Beverage', 58.90, 'Consumer'),
    generateStockData('PCAR', 'PACCAR Inc.', 108.50, 'Industrial'),
    generateStockData('CTAS', 'Cintas Corp.', 685.40, 'Industrial'),
    generateStockData('PAYX', 'Paychex Inc.', 138.50, 'Technology'),
    generateStockData('FAST', 'Fastenal Co.', 78.90, 'Industrial'),
    generateStockData('ODFL', 'Old Dominion Freight', 485.60, 'Industrial'),
    generateStockData('VRSK', 'Verisk Analytics', 258.90, 'Technology'),
    generateStockData('CPRT', 'Copart Inc.', 58.50, 'Industrial'),
    generateStockData('CTSH', 'Cognizant Technology', 78.90, 'Technology'),
    generateStockData('IDXX', 'IDEXX Laboratories', 585.40, 'Healthcare'),
    generateStockData('FTNT', 'Fortinet Inc.', 68.50, 'Technology'),
    generateStockData('DXCM', 'DexCom Inc.', 88.90, 'Healthcare'),
    generateStockData('EA', 'Electronic Arts', 148.50, 'Technology'),
    generateStockData('ILMN', 'Illumina Inc.', 148.90, 'Healthcare'),
    generateStockData('WBA', 'Walgreens Boots Alliance', 28.50, 'Healthcare'),
    generateStockData('ZM', 'Zoom Video Communications', 68.50, 'Technology'),
];

// Russell 1000 - Mid Cap Stocks
export const RUSSELL_MIDCAP = [
    generateStockData('ROKU', 'Roku Inc.', 78.50, 'Technology'),
    generateStockData('TWLO', 'Twilio Inc.', 68.90, 'Technology'),
    generateStockData('OKTA', 'Okta Inc.', 88.50, 'Technology'),
    generateStockData('DOCU', 'DocuSign Inc.', 58.90, 'Technology'),
    generateStockData('ZI', 'ZoomInfo Technologies', 18.50, 'Technology'),
    generateStockData('BILL', 'Bill.com Holdings', 68.50, 'Technology'),
    generateStockData('HUBS', 'HubSpot Inc.', 585.40, 'Technology'),
    generateStockData('SHOP', 'Shopify Inc.', 88.50, 'Technology'),
    generateStockData('SQ', 'Block Inc.', 78.90, 'Finance'),
    generateStockData('UBER', 'Uber Technologies', 68.50, 'Technology'),
    generateStockData('LYFT', 'Lyft Inc.', 18.50, 'Technology'),
    generateStockData('DASH', 'DoorDash Inc.', 148.50, 'Technology'),
    generateStockData('SPOT', 'Spotify Technology', 248.50, 'Media'),
    generateStockData('PINS', 'Pinterest Inc.', 38.50, 'Technology'),
    generateStockData('SNAP', 'Snap Inc.', 12.85, 'Technology'),
    generateStockData('RBLX', 'Roblox Corp.', 48.50, 'Technology'),
    generateStockData('U', 'Unity Software', 38.90, 'Technology'),
    generateStockData('TTWO', 'Take-Two Interactive', 168.50, 'Technology'),
    generateStockData('ATVI', 'Activision Blizzard', 88.50, 'Technology'),
    generateStockData('MTCH', 'Match Group', 38.50, 'Technology'),
];

// ==================== INDIAN STOCKS REMOVED ====================

// Combine all stocks
export const ALL_STOCKS = [
    ...SP500_STOCKS,
    ...NASDAQ_ADDITIONAL,
    ...RUSSELL_MIDCAP,
];

// Export count for reference
export const STOCK_COUNT = {
    US: SP500_STOCKS.length + NASDAQ_ADDITIONAL.length + RUSSELL_MIDCAP.length,
    INDIA: 0,
    TOTAL: SP500_STOCKS.length + NASDAQ_ADDITIONAL.length + RUSSELL_MIDCAP.length
};

