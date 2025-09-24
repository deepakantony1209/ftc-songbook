import { Spinner } from 'react-bootstrap';

export default function LoadingSpinner() {
  return (
    <div className="d-flex justify-content-center p-5">
      <Spinner animation="border" variant="primary" />
    </div>
  );
}
