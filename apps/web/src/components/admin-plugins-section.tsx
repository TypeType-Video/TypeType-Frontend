import { useState } from "react";
import { useAdminPlugins } from "../hooks/use-admin-plugins";
import { adminPluginErrorMessage } from "../lib/plugin-admin-error";
import { m } from "../paraglide/messages.js";
import { AdminPluginSources } from "./admin-plugin-sources";

type Props = {
  enabled: boolean;
  onToast: (message: string) => void;
};

export function AdminPluginsSection({ enabled, onToast }: Props) {
  const plugins = useAdminPlugins(enabled);
  const [busy, setBusy] = useState(false);

  async function act(run: () => Promise<unknown>, done: string) {
    setBusy(true);
    try {
      await run();
      onToast(done);
    } catch (error) {
      onToast(adminPluginErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <AdminPluginSources
        sources={plugins.sources.data ?? []}
        pending={busy}
        onChange={(source, value, acknowledge) =>
          act(
            () => plugins.source.mutateAsync({ url: source.url, value, acknowledge }),
            m.admin_plugins_sources_saved(),
          )
        }
      />
    </div>
  );
}
