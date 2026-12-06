import { toast } from "react-toastify";
import { FaWhatsapp, FaXTwitter, FaRegCopy } from "react-icons/fa6";
import Button from "./Button";

// Share buttons for the game center games. `text` is a function so the
// result is only built when the player shares.
function ShareResult({ text }: { text: () => string }) {
  const full = () => `${text()}\n\nXoga en geogal.vercel.app`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full());
      toast.success("Resultado copiado");
    } catch {
      toast.error("Non se puido copiar");
    }
  };

  return (
    <div className="flex gap-3 w-full">
      <Button
        text="Copiar"
        icon={<FaRegCopy size={18} />}
        disabled={false}
        onClick={copy}
      />
      <Button
        text="WhatsApp"
        icon={<FaWhatsapp size={20} />}
        disabled={false}
        hideText
        onClick={() =>
          window.open(
            `https://wa.me/?text=${encodeURIComponent(full())}`,
            "_blank"
          )
        }
      />
      <Button
        text="X"
        icon={<FaXTwitter size={20} />}
        disabled={false}
        hideText
        onClick={() =>
          window.open(
            `https://twitter.com/intent/tweet?text=${encodeURIComponent(
              full()
            )}`,
            "_blank"
          )
        }
      />
    </div>
  );
}

export default ShareResult;
