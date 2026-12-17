# Integration card: template

This file is a form of future research, not a description of supported SDK.

## Passport

- Verification Date, Service, SDK Family and Researched Connection Method.
- Status: explored / adapter implemented / mock verified / SDK tested / panel confirmed.
- Official sources with direct references and a list of corroborated allegations.

## Connection and event

- Script, npm, mandatory settings and who initializes the client.
- Signature event - call and minimal example with neutral name/properties.
- Types, reserved fields, limits and required panel settings.
- How the event name and user properties are translated; what to do with an unsupported value.

## Life cycle and routing

- Readiness, stub/queue SDK, result type, error, flush, and confirmation meaning.
- Multiple accounts/projects, client addressing, shared global state.
- Automatic pageviews/autocapture, native tags and possible duplicates.
- Disable sending and local development: Application resolution and SDK settings are checked separately.

## Suggested adapter and acceptance

- Transfer client, settings, filter/transform, instance name and readiness policy.
- What facts to check and on which version of the SDK; what the adapter does not promise.
- Mock: One call, mapping/types, two receivers, one error, disconnection, late client, two accounts.
- Real SDK: test project, request/status, then event and settings in the panel. Do not use working statistics for automated tests.
