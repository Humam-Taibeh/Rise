# Contributing to Rise

Thanks for your interest. Please open an issue to agree on the idea before any large change.

## Set up

```bash
git clone https://github.com/Humam-Taibeh/Rise.git
cd Rise
npm install
npm run dev:local   # local Firebase emulators, needs Java 21+
```

## Before you open a pull request

```bash
npm run lint
npm test
npm run test:rules
npm run build
```

- Keep each pull request to one change and describe how you checked it.
- Never commit `.env` files, keys or personal data.
- AI-assisted contributions are welcome: review and test what you submit.

Everyone taking part agrees to the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems as
described in [SECURITY.md](SECURITY.md).
