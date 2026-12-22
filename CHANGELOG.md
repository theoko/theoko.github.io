# Changelog

Newest first.

## 3.0.0 (unreleased)

- tSearch has its original look again: the teddy home page, results with a cited overview and a knowledge panel, AI, images, news, forums, finance, projects and maps, in light and dark.
- The map is a page of its own again. It draws every page, names its clusters, shows a page alone with its neighbours and finds the path between any two.
- tSearch includes the notes of the original library, and its crawler first reads the articles those notes point to.
- Questions such as "how are Plato and Aristotle connected" are answered with the chain of links between the two pages.
- Company rankings are back, counted from the public filings on this site.

## 2.0.0 (2026-12-22)

- Every project on the home page opens a working app at its own address: tSearch, Argus, Greek Community Events, Stock Trends, 0DTE Research Lab, GetMyCoat and Dev Env AI.
- A daily GitHub Actions run collects public filings, community events and the search index into `data/`.
- Greek Community Events tells events from church services and weekly classes. It leaves out family occasions, phone numbers, emails and online meeting links.
- tSearch reads 2,600 Wikipedia pages, shared evenly between its starting topics, with one request for every twenty pages.
- Unit tests run on every push.
- The tSearch link points to the app on this site. teddysearch.com did not answer (error 521) when it was checked on 2026-12-22.

## 1.1.0 (2026-11-26)

- Home page redesigned around a graph of the projects and what they are built with.
