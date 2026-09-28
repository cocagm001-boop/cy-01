/**
 * @class ContainerGrid
 * @extends Phaser.GameObjects.Container
 */
const TILE_SIZE_X = 13;
const TILE_SIZE_Y = 11;
const YARN_FRAME_WIDTH = 14;
const YARN_FRAME_HEIGHT = 18;
const PUZZLE_FIT_LEFT = -205;
const PUZZLE_FIT_RIGHT = 205;
const PUZZLE_FIT_TOP = -220;
const PUZZLE_FIT_BOTTOM = 155;
// Position the complete puzzle within the gameplay area without changing its
// scale or internal cell geometry. Positive padding moves the puzzle away from
// that side (left -> right, top -> down, etc.).
export const PUZZLE_IMAGE_PADDING = Object.freeze({
  paddingTop: 8,
  paddingBottom: 0,
  paddingLeft: 8,
  paddingRight: 0,
});
const REDRAW_DELAY_MS = 25;

export class ContainerGrid extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene
   * @param {Object} levelData
   * @param {Object.<number, number>} palette
   * @param {number} levelIndex
   */
  constructor(scene, levelData, palette, levelIndex) {
    super(scene, 0, 0);

    this.scene = scene;
    const gridImage = levelData.level_grid_image;

    this.gridWidth = gridImage.width;
    this.gridHeight = gridImage.height;

    if (
      !Number.isInteger(this.gridWidth) ||
      !Number.isInteger(this.gridHeight) ||
      this.gridWidth <= 0 ||
      this.gridHeight <= 0
    ) {
      throw new Error("Level grid width and height must be positive integers.");
    }

    // Render with stable native-pixel geometry, then fit the completed texture.
    // This deliberately ignores positioning and scale metadata from the level.
    this.tileSizeX = TILE_SIZE_X;
    this.tileSizeY = TILE_SIZE_Y;
    this.stitchScale = 1;
    this.stitchWidth = YARN_FRAME_WIDTH;
    this.stitchHeight = YARN_FRAME_HEIGHT;
    this.renderPaddingX = Math.max(0, (this.stitchWidth - this.tileSizeX) / 2);
    this.renderPaddingY = Math.max(0, (this.stitchHeight - this.tileSizeY) / 2);
    this.renderWidth = Math.ceil(
      this.gridWidth * this.tileSizeX + this.renderPaddingX * 2,
    );
    this.renderHeight = Math.ceil(
      this.gridHeight * this.tileSizeY + this.renderPaddingY * 2,
    );

    // Visual decorative elements
    this.conveyorBelt = new GameImage(this.scene, 8, -24, "pas");
    this.conveyorStart = new GameImage(
      this.scene,
      -245,
      212,
      "jumpy",
      1,
      "game-hud-sprite",
    );

    // Edge boundary cache tracking non-empty tiles per row/col
    this.edgeCache = {
      bottom: new Int16Array(this.gridWidth).fill(-1),
      top: new Int16Array(this.gridWidth).fill(-1),
      left: new Int16Array(this.gridHeight).fill(-1),
      right: new Int16Array(this.gridHeight).fill(-1),
    };

    // State tracking
    this.totalStitches = 0;
    this.removedStitches = 0;
    this.redrawEvent = null;
    this.dataGrid = this.parseCells(gridImage.cells, palette, levelIndex);
    this.contentPixelBounds = this.calculateContentPixelBounds();
    this.puzzleScale = this.calculatePuzzleScale(this.contentPixelBounds);

    const { paddingTop, paddingBottom, paddingLeft, paddingRight } =
      PUZZLE_IMAGE_PADDING;
    const fitCenterX =
      (PUZZLE_FIT_LEFT + PUZZLE_FIT_RIGHT) / 2 + paddingLeft - paddingRight;
    const fitCenterY =
      (PUZZLE_FIT_TOP + PUZZLE_FIT_BOTTOM) / 2 + paddingTop - paddingBottom;
    const contentCenterX =
      (this.contentPixelBounds.left + this.contentPixelBounds.right) / 2;
    const contentCenterY =
      (this.contentPixelBounds.top + this.contentPixelBounds.bottom) / 2;
    this.gridOriginX = fitCenterX - contentCenterX * this.puzzleScale;
    this.gridOriginY = fitCenterY - contentCenterY * this.puzzleScale;

    // Initialization
    this.initializeEdgeCache();
    this.initRenderTexture();

    scene.add.existing(this);
    this.add([this.conveyorBelt, this.conveyorStart]);
  }

  /**
   * Maps 1D cell index array into 2D grid matrix using the palette
   */
  parseCells(cellData, palette, levelIndex) {
    this.removedStitches = 0;
    this.totalStitches = 0;

    if (!Array.isArray(cellData)) {
      throw new Error("Level grid cells must be an array.");
    }
    if (cellData.length !== this.gridWidth * this.gridHeight) {
      throw new Error(
        `Level grid contains ${cellData.length} cells; expected ${this.gridWidth * this.gridHeight}.`,
      );
    }

    const matrix = [];

    for (let row = 0; row < this.gridHeight; row++) {
      const rowData = [];
      for (let col = 0; col < this.gridWidth; col++) {
        const colorIndex = cellData[row * this.gridWidth + col];
        if (colorIndex !== -1 && palette[colorIndex] === undefined) {
          const message =
            `Grid cell (${col}, ${row}) in level index ${levelIndex ?? "unknown"} ` +
            `references missing palette index ${colorIndex}.`;
          console.error(message);
          throw new Error(message);
        }
        const colorValue = colorIndex === -1 ? null : palette[colorIndex];

        rowData.push(colorValue);
        if (colorValue !== null) this.totalStitches++;
      }
      matrix.push(rowData);
    }

    return matrix;
  }

  calculateContentPixelBounds() {
    let minCol = this.gridWidth;
    let minRow = this.gridHeight;
    let maxCol = -1;
    let maxRow = -1;

    for (let row = 0; row < this.gridHeight; row++) {
      for (let col = 0; col < this.gridWidth; col++) {
        if (this.dataGrid[row][col] === null) continue;
        minCol = Math.min(minCol, col);
        minRow = Math.min(minRow, row);
        maxCol = Math.max(maxCol, col);
        maxRow = Math.max(maxRow, row);
      }
    }

    if (maxCol === -1) {
      return {
        left: 0,
        right: this.renderWidth,
        top: 0,
        bottom: this.renderHeight,
      };
    }

    return {
      left: minCol * this.tileSizeX,
      right: maxCol * this.tileSizeX + this.stitchWidth,
      top: minRow * this.tileSizeY,
      bottom: maxRow * this.tileSizeY + this.stitchHeight,
    };
  }

  calculatePuzzleScale(bounds) {
    const contentWidth = Math.max(1, bounds.right - bounds.left);
    const contentHeight = Math.max(1, bounds.bottom - bounds.top);
    return Math.min(
      (PUZZLE_FIT_RIGHT - PUZZLE_FIT_LEFT) / contentWidth,
      (PUZZLE_FIT_BOTTOM - PUZZLE_FIT_TOP) / contentHeight,
    );
  }

  initializeEdgeCache() {
    for (let row = 0; row < this.gridHeight; row++) {
      for (let col = 0; col < this.gridWidth; col++) {
        if (this.dataGrid[row][col] === null) continue;

        if (this.edgeCache.top[col] === -1) this.edgeCache.top[col] = row;
        this.edgeCache.bottom[col] = row;
        if (this.edgeCache.left[row] === -1) this.edgeCache.left[row] = col;
        this.edgeCache.right[row] = col;
      }
    }
  }

  /**
   * Initializes the render texture and draws the initial grid state
   */
  initRenderTexture() {
    this.rt = this.scene.add
      .renderTexture(
        this.gridOriginX,
        this.gridOriginY,
        this.renderWidth,
        this.renderHeight,
      )
      .setScale(this.puzzleScale);
    this.add(this.rt);

    this.stitchStamp = this.scene.make
      .image({ key: "spritesheet", frame: "yarn", add: false })
      .setOrigin(0.5)
      .setScale(this.stitchScale);

    this.redrawGrid();
  }

  redrawGrid() {
    if (!this.rt?.active) return;

    this.rt.clear();
    this.rt.beginDraw();
    for (let row = 0; row < this.gridHeight; row++) {
      for (let col = 0; col < this.gridWidth; col++) {
        const color = this.dataGrid[row][col];
        if (color === null) continue;

        this.batchDrawStitch(col, row, color);
      }
    }
    this.rt.endDraw();
  }

  batchDrawStitch(col, row, color) {
    this.stitchStamp
      .setPosition(
        this.renderPaddingX + (col + 0.5) * this.tileSizeX,
        this.renderPaddingY + (row + 0.5) * this.tileSizeY,
      )
      .setTint(color);
    this.rt.batchDraw(this.stitchStamp);
  }

  /**
   * Removes a stitch at (col, row) and updates surrounding state
   */
  removeStitch(col, row) {
    if (this.dataGrid[row]?.[col] === null) return;
    this.dataGrid[row][col] = null;

    // Refresh scan boundaries immediately; rendering is safely coalesced below.
    if (row === this.edgeCache.bottom[col]) this.updateEdge("bottom", col);
    if (row === this.edgeCache.top[col]) this.updateEdge("top", col);
    if (col === this.edgeCache.left[row]) this.updateEdge("left", row);
    if (col === this.edgeCache.right[row]) this.updateEdge("right", row);

    // Partial erases are unsafe because adjacent yarn frames overlap their grid
    // cells. Rebuild from dataGrid so removed stitches cannot leave edge pixels.
    if (!this.redrawEvent) {
      this.redrawEvent = this.scene.time.delayedCall(REDRAW_DELAY_MS, () => {
        this.redrawEvent = null;
        this.redrawGrid();
      });
    }

    this.removedStitches++;
    if (this.removedStitches === this.totalStitches) {
      this.scene.gameOver(true);
    }
  }

  /**
   * Scans a specific row or column to recompute the outer edge index
   */
  updateEdge(direction, lineIndex) {
    switch (direction) {
      case "bottom": {
        for (let row = this.gridHeight - 1; row >= 0; row--) {
          if (this.dataGrid[row][lineIndex] !== null) {
            this.edgeCache.bottom[lineIndex] = row;
            return;
          }
        }
        this.edgeCache.bottom[lineIndex] = -1;
        break;
      }
      case "top": {
        for (let row = 0; row < this.gridHeight; row++) {
          if (this.dataGrid[row][lineIndex] !== null) {
            this.edgeCache.top[lineIndex] = row;
            return;
          }
        }
        this.edgeCache.top[lineIndex] = -1;
        break;
      }
      case "left": {
        for (let col = 0; col < this.gridWidth; col++) {
          if (this.dataGrid[lineIndex][col] !== null) {
            this.edgeCache.left[lineIndex] = col;
            return;
          }
        }
        this.edgeCache.left[lineIndex] = -1;
        break;
      }
      case "right": {
        for (let col = this.gridWidth - 1; col >= 0; col--) {
          if (this.dataGrid[lineIndex][col] !== null) {
            this.edgeCache.right[lineIndex] = col;
            return;
          }
        }
        this.edgeCache.right[lineIndex] = -1;
        break;
      }
    }
  }

  getCellCenter(col, row) {
    return {
      x:
        this.gridOriginX +
        (this.renderPaddingX + (col + 0.5) * this.tileSizeX) * this.puzzleScale,
      y:
        this.gridOriginY +
        (this.renderPaddingY + (row + 0.5) * this.tileSizeY) * this.puzzleScale,
    };
  }

  getVisualBounds() {
    return {
      left: this.gridOriginX + this.contentPixelBounds.left * this.puzzleScale,
      right:
        this.gridOriginX + this.contentPixelBounds.right * this.puzzleScale,
      top: this.gridOriginY + this.contentPixelBounds.top * this.puzzleScale,
      bottom:
        this.gridOriginY + this.contentPixelBounds.bottom * this.puzzleScale,
    };
  }

  getPerimeterLength() {
    return 2 * (this.gridWidth + this.gridHeight);
  }

  getEdgeCellAtStep(step) {
    let remainder = step % this.getPerimeterLength();

    if (remainder < this.gridWidth) {
      return {
        edgeIndex: 0,
        remainder,
        col: remainder,
        row: this.edgeCache.bottom[remainder],
      };
    }
    remainder -= this.gridWidth;

    if (remainder < this.gridHeight) {
      const row = this.gridHeight - 1 - remainder;
      return {
        edgeIndex: 1,
        remainder,
        col: this.edgeCache.right[row],
        row,
      };
    }
    remainder -= this.gridHeight;

    if (remainder < this.gridWidth) {
      const col = this.gridWidth - 1 - remainder;
      return {
        edgeIndex: 2,
        remainder,
        col,
        row: this.edgeCache.top[col],
      };
    }
    remainder -= this.gridWidth;

    return {
      edgeIndex: 3,
      remainder,
      col: this.edgeCache.left[remainder],
      row: remainder,
    };
  }

  destroy(fromScene) {
    this.redrawEvent?.remove(false);
    this.redrawEvent = null;
    this.stitchStamp?.destroy();
    super.destroy(fromScene);
  }
}

// Module registration and export bindings
src.register("features.gameplay.ContainerGrid", ContainerGrid);
src.expose({ ContainerGrid });
