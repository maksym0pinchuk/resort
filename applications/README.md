# Applications

`/applications` contains use cases and application orchestration.

Applications sit between products and domain layers. They coordinate platform, enterprise, or bounded-context domain models, but never choose Firebase, localStorage, React, HTTP, or any other runtime technology.

## Responsibilities

Applications are responsible for:

- exposing explicit use cases;
- accepting product input/configuration DTOs;
- requiring dependencies through function parameters/ports;
- constructing or coordinating domain models from `/platform`, `/enterprise`, or other domains;
- returning DTOs or application-safe results;
- optionally publishing application events through a `publishEvent` port.

Applications are not responsible for:

- creating event hubs;
- subscribing to events;
- importing product code;
- importing infrastructure adapters;
- holding React state;
- choosing persistence technology.

## Use Case Shape

Use cases are simple functions.

```js
export default async function resolveSomething({
  provider,
  cache,
  publishEvent = () => {},
}) {
  const result = await provider.read();
  publishEvent('something.resolved', { result });
  return result;
}
```

Ports are named by capability and role, not by technology:

```txt
readCachedSession
readProviderSession
cacheSession
brandAppearanceProvider
publishEvent
```

Avoid:

```txt
readLocalStorageSession
readFirebaseSession
dispatchReduxAction
```

## Current Use Cases

```txt
adapter/resolveAdapter
  -> resolves the boundary adapter that accepted a signal
  -> returns DTO
  -> publishes adapter.resolved / failed

signal/captureSignal
  -> captures raw runtime/browser signals inside a technology adapter before product meaning
  -> returns DTO
  -> publishes signal.captured / failed

manifest/configureManifest
  -> builds a platform Manifest product passport from config
  -> returns DTO
  -> publishes manifest.configured / failed

appearance/resolveAppearance
  -> receives brandAppearanceProvider
  -> builds platform BrandAppearance
  -> publishes appearance.resolved

auth/resolveSession
  -> checks cached session
  -> falls back to provider session
  -> caches valid provider session
  -> publishes auth.session.resolved / missing / failed

identity/resolveIdentity
  -> receives the current auth session
  -> resolves or creates a platform Identity through identityRepository
  -> returns an identity state DTO
  -> publishes identity.resolved / failed

participation/resolveParticipation
  -> receives identity state and product/business context
  -> resolves how the identity participates in this product context
  -> returns a participation DTO
  -> publishes participation.resolved / failed

graph/loadCapabilityGraph
  -> reads the canonical product capability graph through a port
  -> returns a capability graph DTO
  -> publishes capability-graph.loaded / failed

graph/resolveScopeGraph
  -> receives capability graph and participation
  -> projects the capability graph into a participation-scoped graph
  -> returns a scope graph DTO
  -> publishes scope-graph.resolved / failed

interaction/adaptInteraction
  -> receives a captured signal plus adapter/actor hints, source, action signal, input, and request parameters
  -> adapts the signal into an interaction before interpretation
  -> publishes interaction.adapted / failed

interaction/resolveInteraction
  -> receives an interaction, locale provider, and source map
  -> resolves the interaction into product target, locale, active path, and status
  -> publishes interaction.resolved / resolution.failed

graph/resolveGraphPosition
  -> receives resolved interaction and scope graph
  -> resolves where the runtime is now inside the scoped graph
  -> returns node, viewer, active path, locale, and outgoing graph entries
  -> publishes graph-position.resolved / failed

```

## Events

Applications may publish events through a port:

```js
publishEvent('auth.session.resolved', { session }, { source: 'cache' });
```

Applications must not import `createEventHub` or subscribe to events. Event wiring belongs to products.

## Dependency Direction

```txt
applications -> platform / enterprise / other domains -> value-objects
```

Applications must not depend on `/products` or `/infrastructure`.
