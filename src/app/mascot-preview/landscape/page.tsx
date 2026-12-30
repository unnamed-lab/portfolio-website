import type { Metadata } from 'next';
import LandscapeStudy from '@/components/mascot/landscape-study';
import Home from '@/app/page';

export const metadata:Metadata={title:'Paper path study',robots:{index:false,follow:false}};

export default function LandscapePage(): React.JSX.Element {
  return <><Home/><LandscapeStudy/></>;
}
