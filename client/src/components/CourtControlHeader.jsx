import DashboardHeader from './DashboardHeader';

export default function CourtControlHeader(props) {
  return (
    <DashboardHeader
      title="Court Control"
      subtitle="Manage all courts, assign players manually, and enter match results in real time."
      {...props}
    />
  );
}
