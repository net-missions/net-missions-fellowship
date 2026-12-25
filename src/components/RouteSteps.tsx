import { route } from '@/content/route';
import { legs, lengthOf } from '@/lib/route-map';

const meters = (n: number) => `${Math.round(n / 10) * 10}\u00a0m`;

// The way to the church in words, one step for each leg of the 3D route map.
const RouteSteps = () => (
  <ol aria-label="The way to the church" className="mt-8 grid gap-8 md:grid-cols-3">
    {route.steps.map(({ heading, text }, i) => (
      <li key={heading}>
        <h3 className="text-xl font-semibold tracking-[-0.02em]">{heading}</h3>
        <p className="mt-1 text-lg text-muted-foreground">
          {text} About {meters(lengthOf(legs[i]))}.
        </p>
      </li>
    ))}
  </ol>
);

export default RouteSteps;
