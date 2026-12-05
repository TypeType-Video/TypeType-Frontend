import { useState } from "react";
import { useAdminPlugins } from "../hooks/use-admin-plugins";
import { adminPluginErrorMessage } from "../lib/plugin-admin-error";
import { m } from "../paraglide/messages.js";
import type { InstalledPlugin } from "../types/plugins";
import { AdminPluginRow } from "./admin-plugin-row";
import { AdminPluginSources } from "./admin-plugin-sources";
import { ConfirmModal } from "./confirm-modal";

type Props = {
  enabled: boolean;
  onToast: (message: string) => void;
};

export function AdminPluginsSection({ enabled, onToast }: Props) {
  const plugins = useAdminPlugins(enabled);
  const [removing, setRemoving] = useState<InstalledPlugin | null>(null);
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

  const installed = plugins.installed.data ?? [];
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="px-1">
          <h2 className="text-sm font-semibold text-fg">{m.admin_plugins_installed()}</h2>
          <p className="mt-1 text-xs text-fg-soft">{m.admin_plugins_installed_description()}</p>
        </div>
        {plugins.installed.isPending ? (
          <p className="px-1 text-xs text-fg-soft">{m.admin_plugins_loading()}</p>
        ) : plugins.installed.isError ? (
          <p className="px-1 text-xs text-danger-strong">
            {adminPluginErrorMessage(plugins.installed.error)}
          </p>
        ) : installed.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-5 text-sm text-fg-soft">
            {m.admin_plugins_none_installed()}
          </p>
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border">
            {installed.map((plugin) => {
              const name = plugin.status?.manifest?.name ?? plugin.id;
              return (
                <AdminPluginRow
                  key={plugin.id}
                  plugin={plugin}
                  pending={busy}
                  actions={{
                    onToggle: () =>
                      act(
                        () => plugins.toggle.mutateAsync({ id: plugin.id, value: !plugin.enabled }),
                        plugin.enabled
                          ? m.admin_plugins_disabled({ plugin: name })
                          : m.admin_plugins_enabled({ plugin: name }),
                      ),
                    onRemove: () => setRemoving(plugin),
                  }}
                />
              );
            })}
          </div>
        )}
      </section>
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
      {removing && (
        <ConfirmModal
          title={m.admin_plugins_remove_title({
            plugin: removing.status?.manifest?.name ?? removing.id,
          })}
          description={m.admin_plugins_remove_description()}
          confirmLabel={m.admin_plugins_remove()}
          onCancel={() => setRemoving(null)}
          onConfirm={() => {
            const { id, status } = removing;
            setRemoving(null);
            void act(
              () => plugins.remove.mutateAsync(id),
              m.admin_plugins_removed({ plugin: status?.manifest?.name ?? id }),
            );
          }}
        />
      )}
    </div>
  );
}
