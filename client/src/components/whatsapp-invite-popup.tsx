import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, MessageCircle, UsersRound, X } from "lucide-react";

interface WhatsAppInviteProps {
  isOpen: boolean;
  onClose: () => void;
  officialChannel?: string | null;
  discussionGroup?: string | null;
}

export function WhatsAppInvitePopup({
  isOpen,
  onClose,
  officialChannel,
  discussionGroup,
}: WhatsAppInviteProps) {
  const links = [
    { href: officialChannel?.trim(), label: "Rejoindre le canal officiel", Icon: MessageCircle },
    { href: discussionGroup?.trim(), label: "Rejoindre le groupe de discussion", Icon: UsersRound },
  ].filter((item): item is typeof item & { href: string } => Boolean(item.href));

  return (
    <AnimatePresence>
      {isOpen && links.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          data-testid="whatsapp-invite-backdrop"
        >
          <motion.button
            type="button"
            aria-label="Fermer la fenêtre WhatsApp"
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-[#18243a]/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: "spring", damping: 25, stiffness: 320 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="whatsapp-invite-title"
            className="community-popup-panel relative z-10 w-full max-w-sm overflow-hidden rounded-[1.5rem] bg-[#fffefa] shadow-2xl ring-1 ring-black/10"
            data-testid="whatsapp-invite"
          >
            <div className="relative px-6 pb-6 pt-8">
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-[#667589] transition-colors hover:bg-[#eef1ed]"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="mb-4 flex justify-center">
                <div className="grid h-16 w-16 place-items-center rounded-[1.35rem] bg-[#e5f3ed] text-[#147f70]">
                  <MessageCircle className="h-8 w-8" aria-hidden="true" />
                </div>
              </div>
              <h2 id="whatsapp-invite-title" className="mb-2 text-center text-xl font-extrabold text-[#202a43]">
                Restons en contact
              </h2>
              <p className="mb-5 text-center text-sm leading-relaxed text-[#667589]">
                Retrouvez les informations et échanges de la communauté NBC sur WhatsApp.
              </p>
              <div className="grid gap-2.5">
                {links.map(({ href, label, Icon }) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onClose}
                    className="flex min-h-14 items-center gap-3 rounded-xl bg-[#147f70] px-4 py-3 font-bold text-white transition-colors hover:bg-[#106b5e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147f70] focus-visible:ring-offset-2"
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="flex-1 text-sm">{label}</span>
                    <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
