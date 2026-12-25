# The machine that builds the site for Firebase Hosting: Linux, the Node of `engines`, and the
# Chromium of Playwright, which prints the CV after the build. Playwright installs the browser and
# the libraries it needs itself: https://playwright.dev/docs/browsers#install-system-dependencies
FROM node:24-bookworm

ARG PLAYWRIGHT_VERSION
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
RUN npx -y playwright@${PLAYWRIGHT_VERSION} install --with-deps chromium

WORKDIR /app
