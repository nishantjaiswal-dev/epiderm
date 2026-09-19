"""
Epiderma - Grad-CAM Service (Definitive)
Target layer confirmed from notebook cell 30 model printout:
  model.blocks[5][-1].conv_dw  — last InvertedResidual depthwise conv
  Shape: Conv2d(1392, 1392, 3x3, groups=1392) → spatial feature maps
  At 384x384 input this produces 12x12 spatial resolution.

timm model attribute path:
  model.blocks  → Sequential of Sequential blocks
  model.blocks[5]  → last stage (12 InvertedResidual)
  model.blocks[5][-1]  → blocks.5.11 (last one)
  model.blocks[5][-1].conv_dw  → depthwise conv (spatial, good for Grad-CAM)
"""

import logging
import time
import uuid
from pathlib import Path
from typing import Tuple, Optional

import cv2
import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image

from config.settings import settings

logger = logging.getLogger(__name__)


class GradCAM:
    def __init__(self, model: torch.nn.Module):
        self.model  = model
        self._acts: Optional[torch.Tensor] = None
        self._grads: Optional[torch.Tensor] = None
        self._hooks = []

    def _target_layer(self):
        """
        Returns model.blocks[5][-1].conv_dw
        Confirmed from notebook cell 30: blocks.5.11.conv_dw
        Conv2d(1392, 1392, 3x3, stride=1, groups=1392)
        """
        try:
            layer = self.model.blocks[5][-1].conv_dw
            logger.info("Grad-CAM: hooked blocks[5][-1].conv_dw")
            return layer
        except (AttributeError, IndexError):
            pass
        # Fallback to blocks[4][-1].conv_dw
        try:
            layer = self.model.blocks[4][-1].conv_dw
            logger.info("Grad-CAM: hooked blocks[4][-1].conv_dw (fallback)")
            return layer
        except (AttributeError, IndexError):
            pass
        logger.warning("Grad-CAM: falling back to conv_head")
        return self.model.conv_head

    def _register(self, layer):
        def fwd(_, __, out):
            self._acts = out.detach().clone()

        def bwd(_, __, grad_out):
            self._grads = grad_out[0].detach().clone()

        self._hooks.append(layer.register_forward_hook(fwd))
        self._hooks.append(layer.register_full_backward_hook(bwd))

    def _remove(self):
        for h in self._hooks:
            h.remove()
        self._hooks.clear()

    def compute(self, tensor: torch.Tensor,
                target_class: Optional[int] = None) -> np.ndarray:
        layer = self._target_layer()
        self._register(layer)
        try:
            self.model.zero_grad()
            t      = tensor.clone().requires_grad_(True)
            logits = self.model(t)

            if target_class is None:
                target_class = int(logits.argmax(dim=1).item())

            # One-hot backward pass
            logits[0, target_class].backward()

            # Grad-CAM: GAP gradients → channel weights
            weights = self._grads.mean(dim=(2, 3), keepdim=True)  # [1,C,1,1]
            cam     = (weights * self._acts).sum(dim=1, keepdim=True)  # [1,1,H,W]
            cam     = F.relu(cam).squeeze().cpu().numpy()  # [H,W]

            logger.info(
                "Grad-CAM: shape=%s range=[%.4f,%.4f] nonzero=%d/%d",
                cam.shape, float(cam.min()), float(cam.max()),
                int((cam > 0).sum()), int(cam.size),
            )

            # Normalise to [0,1]
            mn, mx = float(cam.min()), float(cam.max())
            if mx - mn > 1e-8:
                cam = (cam - mn) / (mx - mn)
            else:
                # Retry without ReLU
                cam2    = (weights * self._acts).sum(dim=1).squeeze().cpu().numpy()
                mn2, mx2 = float(cam2.min()), float(cam2.max())
                if mx2 - mn2 > 1e-8:
                    cam = (cam2 - mn2) / (mx2 - mn2)
                    logger.info("Grad-CAM: used no-ReLU fallback")
                else:
                    logger.warning("Grad-CAM: uniform activations, returning neutral map")
                    cam = np.ones_like(cam) * 0.5

            return cam.astype(np.float32)

        finally:
            self._remove()
            self.model.zero_grad()


class GradCAMService:
    def __init__(self, model: torch.nn.Module):
        self.model   = model
        self.gradcam = GradCAM(model)
        self.out_dir = Path(settings.GRADCAM_DIR)
        self.out_dir.mkdir(parents=True, exist_ok=True)

    @staticmethod
    def _to_rgb(pil_img: Image.Image, size: int) -> np.ndarray:
        return np.array(
            pil_img.convert("RGB").resize((size, size), Image.BILINEAR)
        )

    @staticmethod
    def _jet(cam: np.ndarray, size: int) -> np.ndarray:
        cam_u8 = np.uint8(255 * cv2.resize(cam, (size, size)))
        bgr    = cv2.applyColorMap(cam_u8, cv2.COLORMAP_JET)
        return cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)

    @staticmethod
    def _blend(orig: np.ndarray, heat: np.ndarray,
               alpha: float = 0.45) -> np.ndarray:
        return np.uint8(alpha * heat + (1 - alpha) * orig)

    def _figure(self, orig: np.ndarray, heat: np.ndarray,
                over: np.ndarray, conf: float, cls: str) -> np.ndarray:
        H, W     = orig.shape[:2]
        pad      = 10
        bar_w    = 50
        title_h  = 40
        pw       = W * 3 + pad * 4 + bar_w
        ph       = H + title_h + pad * 2
        canvas   = np.ones((ph, pw, 3), dtype=np.uint8) * 240

        titles = [
            "Original Dermoscopic Image",
            "Model Attention Heatmap",
            f"Grad-CAM Overlay  {cls} ({conf*100:.1f}%)",
        ]
        for i, (panel, title) in enumerate(zip([orig, heat, over], titles)):
            x0 = pad + i * (W + pad)
            y0 = title_h + pad
            canvas[y0:y0+H, x0:x0+W] = panel
            cv2.putText(canvas, title, (x0, title_h - 8),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.38,
                        (30, 30, 30), 1, cv2.LINE_AA)

        # Colour bar
        bx  = pad * 4 + W * 3
        by  = title_h + pad
        bw  = bar_w - 12
        g   = np.linspace(1, 0, H, dtype=np.float32).reshape(H, 1)
        bar = cv2.cvtColor(
            cv2.applyColorMap(np.uint8(255 * g), cv2.COLORMAP_JET),
            cv2.COLOR_BGR2RGB
        )
        canvas[by:by+H, bx:bx+bw] = np.repeat(bar, bw, axis=1)
        for frac, lbl in [(0,"200"),(0.25,"150"),(0.5,"100"),(0.75,"50"),(1,"0")]:
            ty = by + int(frac * (H - 1))
            cv2.putText(canvas, lbl, (bx + bw + 2, ty + 4),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.30,
                        (50, 50, 50), 1, cv2.LINE_AA)
        return canvas

    def generate_and_save(
        self,
        input_tensor:     torch.Tensor,
        original_image:   Image.Image,
        target_class_idx: Optional[int] = None,
        class_name:       str = "",
        confidence:       float = 0.0,
        scan_id:          Optional[str] = None,
    ) -> Tuple[str, str, str]:
        prefix = scan_id or str(uuid.uuid4())
        ts     = int(time.time())
        size   = 300

        try:
            cam = self.gradcam.compute(input_tensor, target_class=target_class_idx)
        except Exception as e:
            logger.error("Grad-CAM failed: %s", e, exc_info=True)
            cam = np.full((12, 12), 0.5, dtype=np.float32)

        orig = self._to_rgb(original_image, size)
        heat = self._jet(cam, size)
        over = self._blend(orig, heat)
        fig  = self._figure(orig, heat, over, confidence, class_name)

        def save(arr: np.ndarray, suffix: str) -> str:
            fname = f"{prefix}_{suffix}_{ts}.png"
            Image.fromarray(arr).save(str(self.out_dir / fname))
            return f"/gradcam/{fname}"

        return save(heat, "heatmap"), save(over, "overlay"), save(fig, "figure")
