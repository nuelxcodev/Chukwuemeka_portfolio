/**
 * THE one place for contact details.
 *
 * Edit anything here and BOTH the website and the downloaded CV (cv.pdf)
 * pick it up automatically. There is nothing to change in the PDF itself.
 *
 *   email, phones, github, linkedin, location -> printed in the CV header line
 *   portfolio                                 -> link in the CV header. When someone
 *                                                downloads the CV from the live site, the
 *                                                address they are visiting is used instead,
 *                                                so a new domain needs no edit either.
 */
export const CONTACT = {
  email: "chukwuemekacodev@gmail.com",
  phones: ["+234 812 757 5050", "+234 903 912 4772"],
  github: "https://github.com/nuelxcodev", // ⚠ confirm: the old CV linked nuelxcode.github.com and the old button used github.com/nuelxcodev
  linkedin: "https://www.linkedin.com/in/chukwuemeka-ekine-07560b290/",
  portfolio: "https://portfolio-roan-two-57.vercel.app",
  location: "Lagos, Nigeria",
} as const;
