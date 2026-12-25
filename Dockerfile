# The machine that builds the site for Firebase Hosting. Why a container: the site is released from
# a build on Linux, because on Windows Next.js 16.5 writes the prefetch files of route segments into
# nested folders, and a link can then end on a blank page (see `e2e/global-setup.ts`). The container
# gives that build on any computer, with the Node of `engines` and the Chromium of Playwright, which
# prints the CV after the build, whatever is installed outside it. Playwright installs the browser
# and the libraries it needs itself: https://playwright.dev/docs/browsers#install-system-dependencies
FROM node:24-bookworm

ARG PLAYWRIGHT_VERSION
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
RUN npx -y playwright@${PLAYWRIGHT_VERSION} install --with-deps chromium

WORKDIR /app
