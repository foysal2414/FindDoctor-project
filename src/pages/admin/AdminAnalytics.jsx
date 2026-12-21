import { DashboardHeading } from '../../components/DashboardWidgets'
import RectRecharts from '../../charts/RectRecharts'
import { usePageTitle } from '../../utils/pageTitle'

export default function AdminAnalytics() {
  usePageTitle('Platform analytics')
  return <div className="dashboard-page"><DashboardHeading title="Platform analytics" description="Monthly charts use localStorage when records exist, otherwise clearly illustrative sample values." /><RectRecharts /><p className="demo-disclaimer">Charts describe only this browser's demo data. They are not platform-wide or multi-user analytics.</p></div>
}
