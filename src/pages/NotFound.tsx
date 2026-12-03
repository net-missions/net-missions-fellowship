import { Link } from 'react-router-dom';
import PageIntro from '@/components/PageIntro';

const NotFound = () => (
  <PageIntro title="Page not found">
    The address may be mistyped. <Link className="underline" to="/">Go to the home page</Link>.
  </PageIntro>
);

export default NotFound;
