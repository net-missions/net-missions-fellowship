import { Link } from 'react-router-dom';
import PageIntro from '@/components/PageIntro';
import { aboutOpening } from '@/content/photos';

const NotFound = () => (
  <div className="pb-20 md:pb-28">
    <PageIntro title="Page not found" photo={aboutOpening}>
      The address may be mistyped. <Link className="underline" to="/">Go to the home page</Link>.
    </PageIntro>
  </div>
);

export default NotFound;
