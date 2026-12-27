// Weekly curation: update source URL, original excerpt and embed ID together.
// The short excerpts are attributed previews, not summaries or imitation posts.
export type WallPost = { platform: 'LinkedIn' | 'X' | 'Reddit'; author: string; excerpt: string; url: string; embed: string };
export const curatedOn = '27 Dec 2026';
const li = (author: string, excerpt: string, slug: string, id: string): WallPost => ({
  platform: 'LinkedIn', author, excerpt,
  url: 'https://www.linkedin.com/posts/' + slug,
  embed: 'https://www.linkedin.com/embed/feed/update/urn:li:activity:' + id,
});
const x = (author: string, excerpt: string, handle: string, id: string): WallPost => ({
  platform: 'X', author, excerpt, url: 'https://x.com/' + handle + '/status/' + id,
  embed: 'https://platform.twitter.com/embed/Tweet.html?id=' + id + '&dnt=true',
});
const reddit = (sub: string, excerpt: string, id: string): WallPost => ({
  platform: 'Reddit', author: 'r/' + sub, excerpt,
  url: 'https://www.reddit.com/r/' + sub + '/comments/' + id + '/',
  embed: 'https://embed.reddit.com/r/' + sub + '/comments/' + id + '/?embed=true',
});

export const wallPosts: readonly WallPost[] = [
  li('Nicole Strong', 'Calendar invite says 30 mins. You lose an hour.', 'nic-nicole-strong-10351b22_you-know-the-meeting-calendar-invite-says-activity-7444590190448447488-_Uwo', '7444590190448447488'),
  // Original X post links found in Owl Labs' June 2019 roundup of meeting tweets.
  x('Microsoft Outlook', 'This meeting should have been an email.', 'Outlook', '1139532945776099329'),
  reddit('rant', 'This meeting could be an email.', '1q6m2gr'),
  li('Monica Stewart', 'The 60-minute call that ends in "let’s take this offline"', 'monica-stewart_meetings-that-should-have-been-an-email-activity-7496571433578344448-f3Sq', '7496571433578344448'),
  x('Sarah Cooper', 'What really happens in meetings.', 'sarahcpr', '775739445106450432'),
  reddit('antiwork', 'You know how some meetings can be an email.', '10dbhsn'),
  li('Christine Kimani', 'We now spend 15 minutes discussing why we are meeting.', 'christine-kimani-63866b48_commslife-corporatelife-meetings-activity-7502640560868917248-4e0x', '7502640560868917248'),
  li('Sangeeta Gakhar', 'Some meetings exist only to schedule another meeting !!', 'sangeeta-gakhar-97201324_corporatelife-workplacehumor-meetings-activity-7466034715423133696--1tN', '7466034715423133696'),
  reddit('auscorp', 'A question for the "this could have been an email" crew', '1sh68wf'),
  li('Curtis Cook II', 'This meeting could have been an email.', 'curtis-cook-ii-252a35163_this-meeting-could-have-been-an-email-and-activity-7416897877400064001-oT2O', '7416897877400064001'),
];
