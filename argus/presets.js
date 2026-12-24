export const PRESETS = [
  ['Vector databases', `name = "Vector databases"
language = "en"

[search]
phrases = ["vector database", "vector search"]
prefer = ["open source", "HNSW", "benchmark", "Postgres"]
exclude = ["hiring"]

[sources]
use = ["hackernews", "github", "openalex", "stackoverflow", "bluesky", "wikipedia"]

[limits]
per_source = 25
max_age_days = 365
`],
  ['Coral reef restoration', `name = "Coral reef restoration"
language = "en"

[search]
phrases = ["coral restoration", "coral reef restoration"]
prefer = ["larval", "bleaching", "Mediterranean", "heat tolerance"]

[sources]
use = ["openalex", "crossref", "wikipedia", "archive", "bluesky"]

[limits]
per_source = 30
max_age_days = 1095
`],
  ['Server-side request forgery', `name = "Server-side request forgery"
language = "en"

[search]
phrases = ["SSRF", "server-side request forgery"]
prefer = ["CVE", "cloud metadata", "bypass", "DNS rebinding"]

[sources]
use = ["hackernews", "github", "openalex", "stackoverflow", "bluesky"]

[limits]
per_source = 25
max_age_days = 730

# Single pages can be added too. Most sites do not let a browser read them; those show as "unreachable".
[[page]]
url = "https://en.wikipedia.org/wiki/Server-side_request_forgery"
`],
  ['Ελληνική αρχαιολογία', `name = "Ελληνική αρχαιολογία"
language = "el"

[search]
phrases = ["ανασκαφή", "αρχαιολογικός χώρος"]
prefer = ["Κρήτη", "Μυκήνες", "μουσείο"]

[sources]
use = ["wikipedia", "openalex", "crossref", "archive", "bluesky"]

[limits]
per_source = 30
max_age_days = 3650
`],
];
