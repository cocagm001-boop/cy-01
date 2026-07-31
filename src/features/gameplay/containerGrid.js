class ContainerGrid extends Phaser.GameObjects.Container {
  // Tile dimensions for the yarn grid
  static TILE_SIZE_X = 13;
  static TILE_SIZE_Y = 11;

  constructor(scene, levelConfig, paletteMap) {
    super(scene, 0, 0);
    this.scene = scene;
    this.gridSize = levelConfig.level_grid_image.width;
    this.tileSizeX = ContainerGrid.TILE_SIZE_X;
    this.tileSizeY = ContainerGrid.TILE_SIZE_Y;
    this.totalSize = this.gridSize * this.tileSizeX;
    this.offset = this.totalSize / 2;

    // Edge caches for quick collision detection (holds the outermost non-null cell index per row/column)
    this.edgeCache = {
      bottom: new Int16Array(this.gridSize).fill(-1),
      top: new Int16Array(this.gridSize).fill(-1),
      left: new Int16Array(this.gridSize).fill(-1),
      right: new Int16Array(this.gridSize).fill(-1),
    };

    // Background visuals
    this.conveyorBelt = new GameImage(this.scene, 8, -24, "pas");
    this.conveyorStart = new GameImage(this.scene, -250, 212, "jumpy");
    this.add([this.conveyorBelt, this.conveyorStart]);

    // Parse the level data into a 2D grid of color values
    this.dataGrid = this.parseCells(
      levelConfig.level_grid_image.cells,
      paletteMap,
    );

    // Prepare reusable eraser textures
    this.initEraser();
    // Draw the yarn grid using a RenderTexture
    this.initGrid();

    scene.add.existing(this);
  }

  /**
   * Converts the flat cell array into a 2D grid of color tints.
   * Each cell entry is a palette index; we map it to the actual color value.
   */
  parseCells(cells, paletteMap) {
    const grid = [];
    this.removedStitches = 0;
    this.totalStitches = 0;

    for (let row = 0; row < this.gridSize; row++) {
      const rowData = [];
      for (let col = 0; col < this.gridSize; col++) {
        const paletteIndex = cells[row * this.gridSize + col];
        const color = paletteMap[paletteIndex];
        rowData.push(color !== undefined ? color : null);
        this.totalStitches++;
      }
      grid.push(rowData);
    }
    return grid;
  }

  /**
   * Creates the RenderTexture and draws every valid yarn cell.
   * Also populates the edgeCache with the first/last non-null cell in each row/column.
   */
  initGrid() {
    this.renderTexture = this.scene.add.renderTexture(
      -this.offset,
      -this.offset,
      this.totalSize,
      this.totalSize,
    );
    this.add(this.renderTexture);

    this.renderTexture.beginDraw();
    for (let row = 0; row < this.gridSize; row++) {
      for (let col = 0; col < this.gridSize; col++) {
        const color = this.dataGrid[row][col];
        if (color === null) continue;

        const drawX = col * this.tileSizeX;
        const drawY = row * this.tileSizeY;
        this.renderTexture.batchDrawFrame(
          "spritesheet",
          "yarn",
          drawX,
          drawY,
          1,
          this.swapRedBlueChannels(color),
        );

        // Update edge caches
        if (this.edgeCache.top[col] === -1) this.edgeCache.top[col] = row;
        this.edgeCache.bottom[col] = row;
        if (this.edgeCache.left[row] === -1) this.edgeCache.left[row] = col;
        this.edgeCache.right[row] = col;
      }
    }
    this.renderTexture.endDraw();
  }

  /**
   * Generates two small textures used as eraser stamps:
   * - "eraser_pixel": erases exactly one tile
   * - "eraser_pixel_down": erases a tile plus the bottom edge (when no tile below)
   */
  initEraser() {
    if (!this.scene.textures.exists("eraser_pixel")) {
      const gfx = this.scene.make.graphics({ add: false });
      gfx.fillStyle(0xffffff, 1);
      gfx.fillRect(0, 0, this.tileSizeX + 1, this.tileSizeY);
      gfx.generateTexture("eraser_pixel", this.tileSizeX + 1, this.tileSizeY);
      gfx.destroy();
    }

    if (!this.scene.textures.exists("eraser_pixel_down")) {
      const gfx = this.scene.make.graphics({ add: false });
      gfx.fillStyle(0xffffff, 1);
      gfx.fillRect(0, 0, this.tileSizeX + 1, this.tileSizeX + 5);
      gfx.generateTexture(
        "eraser_pixel_down",
        this.tileSizeX + 1,
        this.tileSizeX + 5,
      );
      gfx.destroy();
    }
  }

  /**
   * Removes a stitch at (col, row), updates the visual grid and edge cache.
   * Triggers a win condition when all stitches are removed.
   */
  removeStitch(col, row) {
    this.dataGrid[row][col] = null;

    this.scene.time.delayedCall(25, () => {
      const hasTileBelow =
        row + 1 < this.gridSize && this.dataGrid[row + 1][col] !== null;
      const eraseKey = hasTileBelow ? "eraser_pixel" : "eraser_pixel_down";
      this.renderTexture.erase(
        eraseKey,
        col * this.tileSizeX,
        row * this.tileSizeY,
      );

      // Redraw the tile above if it exists (it may have had its bottom edge exposed)
      if (row > 0) {
        const colorAbove = this.dataGrid[row - 1][col];
        if (colorAbove !== null) {
          this.renderTexture.beginDraw();
          this.renderTexture.batchDrawFrame(
            "spritesheet",
            "yarn",
            col * this.tileSizeX,
            (row - 1) * this.tileSizeY,
            1,
            this.swapRedBlueChannels(colorAbove),
          );
          this.renderTexture.endDraw();
        }
      }

      // Refresh edges if the removed cell was at an extremity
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
   * Recalculates the outermost non-null cell for a given side (top/bottom for columns,
   * left/right for rows).
   */
  updateEdge(side, index) {
    const max = this.gridSize;
    if (side === "bottom") {
      for (let row = max - 1; row >= 0; row--) {
        if (this.dataGrid[row][index] !== null) {
          this.edgeCache.bottom[index] = row;
          return;
        }
      }
      this.edgeCache.bottom[index] = -1;
    } else if (side === "top") {
      for (let row = 0; row < max; row++) {
        if (this.dataGrid[row][index] !== null) {
          this.edgeCache.top[index] = row;
          return;
        }
      }
      this.edgeCache.top[index] = -1;
    } else if (side === "left") {
      for (let col = 0; col < max; col++) {
        if (this.dataGrid[index][col] !== null) {
          this.edgeCache.left[index] = col;
          return;
        }
      }
      this.edgeCache.left[index] = -1;
    } else if (side === "right") {
      for (let col = max - 1; col >= 0; col--) {
        if (this.dataGrid[index][col] !== null) {
          this.edgeCache.right[index] = col;
          return;
        }
      }
      this.edgeCache.right[index] = -1;
    }
  }

  /**
   * Swaps the red and blue channels of an RGB integer.
   * Used because the yarn colors are stored in ABGR format but the sprite tint expects ARGB.
   */
  swapRedBlueChannels(color) {
    return (
      ((color & 0xff) << 16) | ((color >> 8) & 0xff00) | ((color >> 16) & 0xff)
    );
  }
}

src.register("features.gameplay.ContainerGrid", ContainerGrid);
src.expose({ ContainerGrid });

export { ContainerGrid };
