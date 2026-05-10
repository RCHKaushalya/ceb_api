# CEB Schedule API

A lightweight Express API that serves upcoming power-cut schedule data for a Flutter app.

The service exposes districts, areas, and schedule records in a simple JSON format that is easy to consume from mobile clients.

## What it provides

- A list of available districts
- Areas for a selected district
- Upcoming schedule entries with `start_time` and `end_time`
- JSON responses designed for Flutter `http`/`dio` clients

## Tech Stack

- Node.js
- Express

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the server

```bash
npm start
```

By default, the API runs on `http://localhost:3000`.

## API Endpoints

### `GET /districts`

Returns all supported districts.

Example:

```bash
curl http://localhost:3000/districts
```

Response:

```json
[
  "Colombo",
  "Gampaha",
  "Kalutara"
]
```

### `GET /areas?district=Colombo`

Returns all areas for a district.

Example:

```bash
curl "http://localhost:3000/areas?district=Colombo"
```

Response:

```json
[
  "Nugegoda",
  "Maharagama",
  "Dehiwala"
]
```

### `GET /schedule`

Returns all upcoming schedule entries.

You can filter by district, area, or both.

Examples:

```bash
curl "http://localhost:3000/schedule?district=Colombo&area=Nugegoda"
```

```bash
curl "http://localhost:3000/schedule?district=Kandy"
```

Response:

```json
{
  "power_cuts": [
    {
      "area": "Nugegoda",
      "district": "Colombo",
      "group": "A",
      "start_time": "2026-05-11T12:30:00+05:30",
      "end_time": "2026-05-11T14:30:00+05:30"
    }
  ]
}
```

## Response Shape

### Districts

```json
[
  "Colombo",
  "Gampaha"
]
```

### Areas

```json
[
  "Nugegoda",
  "Maharagama"
]
```

### Schedule

```json
{
  "power_cuts": [
    {
      "area": "Nugegoda",
      "district": "Colombo",
      "group": "A",
      "start_time": "2026-05-11T06:00:00+05:30",
      "end_time": "2026-05-11T08:00:00+05:30"
    }
  ]
}
```

## Flutter Integration

### Example using `http`

```dart
import 'dart:convert';
import 'package:http/http.dart' as http;

Future<List<dynamic>> fetchSchedule(String district, String area) async {
  final uri = Uri.parse(
    'http://localhost:3000/schedule?district=$district&area=$area',
  );

  final response = await http.get(uri);

  if (response.statusCode != 200) {
    throw Exception('Failed to load schedule');
  }

  final data = jsonDecode(response.body) as Map<String, dynamic>;
  return data['power_cuts'] as List<dynamic>;
}
```

### Example using `dio`

```dart
import 'package:dio/dio.dart';

final dio = Dio(BaseOptions(baseUrl: 'http://localhost:3000'));

Future<List<dynamic>> fetchDistricts() async {
  final response = await dio.get('/districts');
  return response.data as List<dynamic>;
}
```

## Notes

- The schedule is generated as upcoming data from the current date, so it always returns future dates.
- The data model is intentionally simple so it can be swapped later with a real CEB feed or database-backed source.
- If you deploy the API for a mobile app, update the base URL in Flutter from `localhost` to your public server address.

## License

No license has been declared yet.