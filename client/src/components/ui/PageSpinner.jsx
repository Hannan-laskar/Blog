import Spinner from './Spinner.jsx';

// Full-area loading state for pages and route guards
function PageSpinner({ label = 'Loading' }) {
  return (
    <div className="flex justify-center py-24 text-brand-600">
      <Spinner size="lg" label={label} />
    </div>
  );
}

export default PageSpinner;
