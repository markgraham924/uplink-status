# Uplink status

A connection can be working while its backup has failed. I wanted a dashboard that would tell those two situations apart. This small JavaScript example models the decision using invented observations, with no network requests or dependencies.

[Try the scenarios](https://portfolio-924924.web.app/#uplink-status)

```js
import { describe } from './status.mjs'

const snapshot = { route: 'primary', primary: true, backup: false, age: 8 }
console.log(describe(snapshot).title) // Reduced resilience
```

Pass the gateway's selected route (`primary` or `backup`), two link states (true, false or unknown) and the age of the oldest observation in seconds. Use the timestamp of the last successful poll, even when the state has stayed the same. The default freshness limit is 90 seconds. Supply a second argument to match a different reporting interval.

| Evidence | State |
| --- | --- |
| Missing or expired timestamp | unknown |
| Both links explicitly down | down |
| Route absent or selected link unconfirmed | unknown |
| Backup selected and up | backup |
| Primary selected and up, backup down or unconfirmed | degraded |
| Primary selected, both links up | ready |

The order matters. Stale reports cannot establish an outage or a recovery. Link state alone cannot prove DNS works or that a device can reach a service. This example never switches a route.

Run `node --test` with Node 20 or newer.
