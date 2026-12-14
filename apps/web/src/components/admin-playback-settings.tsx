import { ExternalLink } from "lucide-react";
import { RETURN_YOUTUBE_DISLIKE } from "../lib/return-youtube-dislike";
import { m } from "../paraglide/messages.js";
import type { AdminSettings } from "../types/admin";
import {
  ADMIN_SECTION,
  AdminTextField,
  AdminToggleRow,
  SectionTitle,
} from "./admin-setting-controls";

type Props = {
  settings: AdminSettings;
  patch: <Key extends keyof AdminSettings>(key: Key, value: AdminSettings[Key]) => void;
};

export function AdminPlaybackSettings({ settings, patch }: Props) {
  return (
    <section>
      <SectionTitle title={m.admin_playback_label()} description={m.admin_playback_description()} />
      <div className={ADMIN_SECTION}>
        <AdminToggleRow
          label={m.admin_bilibili_mirror_probing_label()}
          description={m.admin_bilibili_mirror_probing_description()}
          checked={settings.bilibiliMirrorProbingEnabled ?? false}
          onChange={(value) => patch("bilibiliMirrorProbingEnabled", value)}
        />
        <AdminToggleRow
          label={m.admin_youtube_dislikes_label()}
          description={m.admin_youtube_dislikes_description()}
          checked={settings.returnYoutubeDislikeEnabled ?? false}
          onChange={(value) => patch("returnYoutubeDislikeEnabled", value)}
        >
          <a
            href={RETURN_YOUTUBE_DISLIKE.url}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-fg hover:underline"
          >
            <img src={RETURN_YOUTUBE_DISLIKE.logo} alt="" className="size-4" />
            {RETURN_YOUTUBE_DISLIKE.name}
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        </AdminToggleRow>
        {settings.returnYoutubeDislikeEnabled && (
          <AdminTextField
            label={m.admin_youtube_dislikes_url_label()}
            description={m.admin_youtube_dislikes_url_description()}
            value={settings.returnYoutubeDislikeUrl ?? ""}
            placeholder={RETURN_YOUTUBE_DISLIKE.api}
            onChange={(value) => patch("returnYoutubeDislikeUrl", value || null)}
          />
        )}
      </div>
    </section>
  );
}
