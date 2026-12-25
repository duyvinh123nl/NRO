import type { RaceId } from '../types';
import {
  DIR8_NAMES,
  getDiscipleSprite,
  getEarthSprite,
  getFriezaSprite,
  getGokuWalkV2,
  getNamekSprite,
  getTransformedGokuSprite,
  GOKU_WALK_ROWS,
  GOKU_WALK_SHEETS,
  NAMEK_SPRITE_SHEETS,
  EARTH_SPRITE_SHEETS,
  FRIEZA_SPRITE_SHEETS,
  type DiscipleSheetName,
  type EarthSheetKey,
  type FriezaSheetKey,
  type NamekSheetKey,
  type TransformForm,
} from './worldAssets';
export class CharacterPreview2D {
  private raf = 0;
  private alive = true;
  private idx = 0;
  private dragging = false;
  private lastX = 0;
  private timer = 0;
  private discipleSpriteKey: string | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    raceId: RaceId,
    isDisciple = false,
    discipleSpriteKey?: string,
    gender: 'male' | 'female' = 'male'
  ) {
    const isFemale = gender === 'female';
    const ctx = canvas.getContext('2d')!;
    if (isDisciple) this.discipleSpriteKey = discipleSpriteKey || 'earth';
    canvas.addEventListener('mousedown', (e) => { this.dragging = true; this.lastX = e.clientX; });
    window.addEventListener('mouseup', () => { this.dragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      if (Math.abs(dx) > 18) {
        this.idx = (this.idx + (dx > 0 ? 1 : 7)) % 8;
        this.lastX = e.clientX;
      }
    });

    const drawRaceFrame = (
      img: HTMLImageElement,
      cw: number,
      ch: number,
      frameIdx: number,
      flipX: boolean,
      heightPad = 20
    ) => {
      if (!img.complete || img.naturalWidth <= 0) return;
      const sh = canvas.height - heightPad;
      const sw = sh * (cw / ch);
      const dy = canvas.height - 6 - sh;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (flipX) {
        ctx.translate(canvas.width / 2, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, frameIdx * cw, 0, cw, ch, -sw / 2, dy, sw, sh);
      } else {
        ctx.drawImage(img, frameIdx * cw, 0, cw, ch, (canvas.width - sw) / 2, dy, sw, sh);
      }
      ctx.restore();
    };

    const tick = () => {
      if (!this.alive) return;
      this.raf = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const isLeft = this.idx === 1 || this.idx === 2;
      const isBack = this.idx === 3 || this.idx === 4 || this.idx === 5;
      const isRight = this.idx === 6 || this.idx === 7;

      if (isDisciple) {
        // Đệ tử: 7 bộ sprite thật /assets/sprites/disciples/<spriteKey>/ (4 frame 128x128)
        const spriteKey = this.discipleSpriteKey || 'earth';
        let sheet: DiscipleSheetName = 'walk_down';
        if (isLeft || isRight) sheet = 'walk_right';
        else if (isBack) sheet = 'walk_up';
        const img = getDiscipleSprite(spriteKey, sheet);
        const frame = Math.floor(performance.now() / 140) % 4;
        drawRaceFrame(img, 128, 128, frame, isLeft, 18);
      } else if (raceId === 'saiyan') {
        const dirName = DIR8_NAMES[this.idx];
        const meta = GOKU_WALK_ROWS[dirName] || GOKU_WALK_ROWS.front;
        const sheet = GOKU_WALK_SHEETS[meta.sheet];
        const v2 = getGokuWalkV2(meta.sheet, isFemale);
        if (v2.complete && v2.naturalWidth > 0) {
          const sh = (canvas.height - 22) * (meta.scale / 0.905);
          const sw = sh * (sheet.cw / sheet.ch) * (meta.scaleX ?? 1);
          const sy = canvas.height - 4 - sh + (12 / sheet.ch) * sh;
          ctx.save();
          ctx.imageSmoothingEnabled = true;
          if (meta.flipX) {
            ctx.translate(canvas.width / 2, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(v2, 1 * sheet.cw, 0, sheet.cw, sheet.ch, -sw / 2, sy, sw, sh);
          } else {
            ctx.drawImage(v2, 1 * sheet.cw, 0, sheet.cw, sheet.ch, (canvas.width - sw) / 2, sy, sw, sh);
          }
          ctx.restore();
        }
      } else if (raceId === 'earth') {
        const key: EarthSheetKey = isLeft || isRight ? 'walk_right' : isBack ? 'walk_up' : 'walk_down';
        const meta = EARTH_SPRITE_SHEETS[key];
        const img = getEarthSprite(key, isFemale);
        drawRaceFrame(img, meta.cw, meta.ch, 0, isLeft, 20);
      } else if (raceId === 'namek') {
        const key: NamekSheetKey = isLeft || isRight ? 'right' : isBack ? 'up' : 'down';
        const meta = NAMEK_SPRITE_SHEETS[key];
        const img = getNamekSprite(key, isFemale);
        drawRaceFrame(img, meta.cw, meta.ch, 0, isLeft, 20);
      } else if (raceId === 'frieza') {
        const key: FriezaSheetKey = isLeft || isRight ? 'walk_right' : isBack ? 'walk_up' : 'walk_down';
        const meta = FRIEZA_SPRITE_SHEETS[key];
        const img = getFriezaSprite(key, false, isFemale);
        drawRaceFrame(img, meta.cw, meta.ch, 0, isLeft, 20);
      }
    };
    tick();
  }

  public rotate(step: number) {
    this.idx = (this.idx + step + 8) % 8;
  }

  public dispose() {
    this.alive = false;
    cancelAnimationFrame(this.raf);
  }
}

