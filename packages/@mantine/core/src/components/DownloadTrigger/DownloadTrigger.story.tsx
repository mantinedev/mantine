import { Button } from '../Button';
import { DownloadTrigger } from './DownloadTrigger';

export default { title: 'DownloadTrigger' };

const csv = `name,role
Alice,Engineer
Bob,Designer`;

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <DownloadTrigger data={csv} fileName="report.csv" mimeType="text/csv">
        {({ download }) => <Button onClick={download}>Export CSV</Button>}
      </DownloadTrigger>
    </div>
  );
}
