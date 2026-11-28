import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Icon } from '../components/ui/Icon';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <Card>
      <div className="m3-empty-state">
        <span className="m3-empty-icon">
          <Icon name="explore_off" size={28} />
        </span>
        <h2 className="t-title-large">Page not found</h2>
        <p className="t-body-medium">
          The route you opened does not exist in StudyFlow.
        </p>
        <Button icon="home" onClick={() => navigate('/')}>
          Back to Dashboard
        </Button>
      </div>
    </Card>
  );
}
