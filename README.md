# Twyce

Thrift stores, vintage shops, flea markets, estate sales and clothing swaps, city by city. Built with Expo (React Native).

- Cities: Amsterdam, Vienna, Los Angeles (bundled data in `src/data/`, works offline)
- Tabs: Home (saved spots), Discover (search, filters, list and map), Swap (host swaps, markets, estate sales), Sellers (independent sellers, hidden gems)
- Map: Leaflet with free CARTO tiles over OpenStreetMap data, no API keys

## Run locally
```
npm install
npx expo start
```
Scan the QR with Expo Go.

## Publishing to Expo Go
Every push to `main` runs `.github/workflows/expo-go.yml`, which publishes an EAS Update. The job summary shows a QR code to open it in Expo Go. Needs the `EXPO_TOKEN` repository secret.
