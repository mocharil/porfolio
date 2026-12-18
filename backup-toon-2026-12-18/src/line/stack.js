// Icons for the tools named in content.js. A tool without an icon gets a lettered badge.
const ICONS = {
  Python: 'python.png', FastAPI: 'fastapi.png', Flask: 'flask.png', JavaScript: 'javascript.png', Java: 'java.png',
  Elasticsearch: 'elasticsearch.png', Kibana: 'kibana.png', MySQL: 'mysql.png', MongoDB: 'mongodb.png', ArangoDB: 'arangodb.png',
  BigQuery: 'bigquery.png', Airflow: 'airflow.png', Spark: 'spark.png', Gephi: 'gephi.png', Docker: 'docker.png', Selenium: 'selenium.png',
  Redash: 'redash.png', Looker: 'looker.png', Metabase: 'metabase.png', Archer: 'archer.png',
  'Google Cloud': 'google-cloud.png', 'Cloud Run': 'cloud-run.png', 'Cloud Storage': 'cloud-storage.png',
  'Vertex AI': 'vertex-ai.png', 'Document AI': 'document-ai.png', Gemini: 'gemini.svg', 'Gemini Enterprise': 'gemini.svg', Claude: 'claude.png',
  PostgreSQL: 'postgresql.svg', Redis: 'redis.svg', 'Next.js': 'nextdotjs.svg', MapLibre: 'maplibre.svg', Playwright: 'playwright.svg',
};

export const iconFor = name => ICONS[name] && `/line/stack/${ICONS[name]}`;

const SHORT = { IAM: 'IAM' };

// Badge letters: from SHORT, else the first letters of two words ("Agent registry" is "AR"), else two letters.
export const initials = name => {
  if (SHORT[name]) return SHORT[name];
  const words = name.split(' ');
  return words.length > 1 ? (words[0][0] + words[1][0]).toUpperCase() : name.slice(0, 2);
};
