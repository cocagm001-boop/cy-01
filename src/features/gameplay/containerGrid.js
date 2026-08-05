/**
 * @class ContainerGrid
 * @extends Phaser.GameObjects.Container
 */
export class ContainerGrid extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene
   * @param {Object} levelData
   * @param {Array} palette
   */
  constructor(scene, levelData, palette) {
    super(scene, 0, 0);

    this.scene = scene;
    this.gridSize = levelData.level_grid_image.width;

    // Grid dimensions
    this.tileSizeX = 13;
    this.tileSizeY = 11;
    this.totalSize = this.gridSize * this.tileSizeX;
    this.offset = this.totalSize / 2;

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
      bottom: new Int16Array(this.gridSize).fill(-1),
      top: new Int16Array(this.gridSize).fill(-1),
      left: new Int16Array(this.gridSize).fill(-1),
      right: new Int16Array(this.gridSize).fill(-1),
    };

    // State tracking
    this.totalStitches = 0;
    this.removedStitches = 0;
    this.dataGrid = this.parseCells(levelData.level_grid_image.cells, palette);

    // Initialization
    this.initEraserTextures();
    this.initRenderTexture();

    scene.add.existing(this);
    this.add([this.conveyorBelt, this.conveyorStart]);
  }

  /**
   * Maps 1D cell index array into 2D grid matrix using the palette
   */
  parseCells(cellData, palette) {
    this.removedStitches = 0;
    this.totalStitches = 0;

    const matrix = [];

    for (let row = 0; row < this.gridSize; row++) {
      const rowData = [];
      for (let col = 0; col < this.gridSize; col++) {
        const colorIndex = cellData[row * this.gridSize + col];
        const colorValue = palette[colorIndex] ?? null;

        rowData.push(colorValue);
        this.totalStitches++;
      }
      matrix.push(rowData);
    }

    return matrix;
  }

  /**
   * Initializes the render texture and draws the initial grid state
   */
  initRenderTexture() {
    this.rt = this.scene.add.renderTexture(
      -this.offset,
      -this.offset,
      this.totalSize,
      this.totalSize,
    );
    this.add(this.rt);

    this.rt.beginDraw();
    for (let row = 0; row < this.gridSize; row++) {
      for (let col = 0; col < this.gridSize; col++) {
        const color = this.dataGrid[row][col];
        if (color === null) continue;

        // Draw yarn sprite frame
        this.rt.batchDrawFrame(
          "spritesheet",
          "yarn",
          col * this.tileSizeX,
          row * this.tileSizeY,
          1,
          this.swapRedBlue(color),
        );

        // Update initial boundary caches
        if (this.edgeCache.top[col] === -1) {
          this.edgeCache.top[col] = row;
        }
        this.edgeCache.bottom[col] = row;

        if (this.edgeCache.left[row] === -1) {
          this.edgeCache.left[row] = col;
        }
        this.edgeCache.right[row] = col;
      }
    }
    this.rt.endDraw();
  }

  /**
   * Ensures standard white textures exist for erasing operations
   */
  initEraserTextures() {
    this.createEraserTexture(
      "eraser_pixel",
      this.tileSizeX + 1,
      this.tileSizeY,
    );
    this.createEraserTexture(
      "eraser_pixel_down",
      this.tileSizeX + 1,
      this.tileSizeX + 5,
    );
  }

  createEraserTexture(key, width, height) {
    if (this.scene.textures.exists(key)) return;

    const graphics = this.scene.make.graphics({ x: 0, y: 0, add: false });
    graphics.fillStyle(0xffffff, 1).fillRect(0, 0, width, height);
    graphics.generateTexture(key, width, height);
    graphics.destroy();
  }

  /**
   * Removes a stitch at (col, row) and updates surrounding state
   */
  removeStitch(col, row) {
    this.dataGrid[row][col] = null;

    this.scene.time.delayedCall(25, () => {
      const isBottomEdge =
        row + 1 === this.gridSize || this.dataGrid[row + 1][col] === null;
      const eraserKey = isBottomEdge ? "eraser_pixel_down" : "eraser_pixel";

      this.rt.erase(eraserKey, col * this.tileSizeX, row * this.tileSizeY);

      // Redraw stitch directly above if it exists to fix overlapping visual artifacts
      if (row > 0) {
        const topNeighborColor = this.dataGrid[row - 1][col];
        if (topNeighborColor !== null) {
          this.rt.beginDraw();
          this.rt.batchDrawFrame(
            "spritesheet",
            "yarn",
            col * this.tileSizeX,
            (row - 1) * this.tileSizeY,
            1,
            this.swapRedBlue(topNeighborColor),
          );
          this.rt.endDraw();
        }
      }

      // Refresh edge cache if modified cell was at an edge
      if (row === this.edgeCache.bottom[col]) this.updateEdge("bottom", col);
      if (row === this.edgeCache.top[col]) this.updateEdge("top", col);
      if (col === this.edgeCache.left[row]) this.updateEdge("left", row);
      if (col === this.edgeCache.right[row]) this.updateEdge("right", row);
    });

    this.removedStitches++;
    if (this.removedStitches === this.totalStitches) {
      this.scene.gameOver(true);
    }
  }

  /**
   * Scans a specific row or column to recompute the outer edge index
   */
  updateEdge(direction, lineIndex) {
    const size = this.gridSize;

    switch (direction) {
      case "bottom": {
        for (let row = size - 1; row >= 0; row--) {
          if (this.dataGrid[row][lineIndex] !== null) {
            this.edgeCache.bottom[lineIndex] = row;
            return;
          }
        }
        this.edgeCache.bottom[lineIndex] = -1;
        break;
      }
      case "top": {
        for (let row = 0; row < size; row++) {
          if (this.dataGrid[row][lineIndex] !== null) {
            this.edgeCache.top[lineIndex] = row;
            return;
          }
        }
        this.edgeCache.top[lineIndex] = -1;
        break;
      }
      case "left": {
        for (let col = 0; col < size; col++) {
          if (this.dataGrid[lineIndex][col] !== null) {
            this.edgeCache.left[lineIndex] = col;
            return;
          }
        }
        this.edgeCache.left[lineIndex] = -1;
        break;
      }
      case "right": {
        for (let col = size - 1; col >= 0; col--) {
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

  /**
   * Converts RGB color integer endianness (RGB <-> BGR)
   * @param {number} color
   * @returns {number}
   */
  swapRedBlue(color) {
    return ((color & 0xff) << 16) | (color & 0xff00) | ((color >> 16) & 0xff);
  }
}

// Module registration and export bindings
src.register("features.gameplay.ContainerGrid", ContainerGrid);
src.expose({ ContainerGrid });
