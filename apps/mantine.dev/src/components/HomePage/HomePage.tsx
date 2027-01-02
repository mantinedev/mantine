import { DocsFooter } from '../DocsFooter';
import { Shell } from '../Shell';
import { HomePageBuiltWith } from './HomePageBuiltWith/HomePageBuiltWith';
import { HomePageColors } from './HomePageColors/HomePageColors';
import { HomePageCombobox } from './HomePageCombobox/HomePageCombobox';
import { HomePageCommunity } from './HomePageCommunity/HomePageCommunity';
import { HomePageComponents } from './HomePageComponents/HomePageComponents';
import { HomePageExtensions } from './HomePageExtensions/HomePageExtensions';
import { HomePageForm } from './HomePageForm/HomePageForm';
import { HomePageGetStarted } from './HomePageGetStarted/HomePageGetStarted';
import { HomePageHooks } from './HomePageHooks/HomePageHooks';
import { HomePageJoin } from './HomePageJoin/HomePageJoin';
import { HomePageJumbotron } from './HomePageJumbotron/HomePageJumbotron';
import { HomePageLLM } from './HomePageLLM/HomePageLLM';
import { HomePageSponsors } from './HomePageSponsors/HomePageSponsors';
import { HomePageStyles } from './HomePageStyles/HomePageStyles';
import { HomePageThemes } from './HomePageThemes/HomePageThemes';
import classes from './HomePage.module.css';

export function HomePage() {
  return (
    <Shell withNavbar={false} fluid withNav={false}>
      <div className={classes.root}>
        <HomePageJumbotron />
        <HomePageSponsors />
        <HomePageLLM />
        <HomePageComponents />
        <HomePageColors />
        <HomePageThemes />
        <HomePageHooks />
        <HomePageStyles />
        <HomePageCombobox />
        <HomePageExtensions />
        <HomePageForm />
        <HomePageBuiltWith />
        <HomePageCommunity />
        <HomePageJoin />
        <HomePageGetStarted />
      </div>
      <DocsFooter withNavbar={false} />
    </Shell>
  );
}
