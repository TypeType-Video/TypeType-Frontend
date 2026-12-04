// Every claim on the privacy page links to the code that does it, pinned to the commit the text was checked against.
// Move a ref only after checking that the linked lines still say the same thing.
const SERVER_REF = "53111210dd1dc97f6bcd04e255d24fe6c1a92150";
const WEB_REF = "964ad4147c2452f2ca8b7ccff415262a10add02a";
const LIVE_REF = "09204c166941524bd4a361f32bb70fde936e3935";
const DOWNLOADER_REF = "3f17dbadf0b36519fcec538ecd4c1ad480b01601";

const GITHUB = "https://github.com/TypeType-Video";

export const serverCode = (path: string) =>
  `${GITHUB}/TypeType-Server-Go/blob/${SERVER_REF}/${path}`;
export const webCode = (path: string) => `${GITHUB}/TypeType-Frontend/blob/${WEB_REF}/${path}`;
export const liveCode = (path: string) => `${GITHUB}/TypeType-Live/blob/${LIVE_REF}/${path}`;
export const downloaderCode = (path: string) =>
  `${GITHUB}/TypeType-Downloader/blob/${DOWNLOADER_REF}/${path}`;

export const schema = (line: number) => serverCode(`internal/db/schema.sql#L${line}`);

export const INSTALL_COMMAND = "curl -fsSL https://watch.typetype.video/install | sh";
export const INSTALL_SCRIPT = `${GITHUB}/TypeType/blob/main/scripts/install-stack.sh`;

export const LICENSES = [
  { repo: "TypeType-Server-Go", spdx: "AGPL-3.0" },
  { repo: "TypeType-Live", spdx: "AGPL-3.0" },
  { repo: "TypeType-Downloader", spdx: "GPL-3.0-or-later" },
  { repo: "TypeType-Frontend", spdx: "MIT" },
  { repo: "TypeType-Token", spdx: "MIT" },
  { repo: "TypeType-Player", spdx: "MIT" },
  { repo: "TypeType", spdx: "MIT" },
] as const;

export const repoUrl = (repo: string) => `${GITHUB}/${repo}`;
