class ContainerGrid extends Phaser.GameObjects.Container {
  constructor(a, b, e) {
    super(a, 0, 0);
    this.scene = a;
    this.gridSize = b.level_grid_image.width;
    this.tileSizeX = 13;
    this.tileSizeY = 11;
    this.totalSize = this.gridSize * this.tileSizeX;
    this.offset = this.totalSize / 2;
    this.conveyorBelt = new GameImage(this.scene, 8, -24, "pas");
    this.conveyorStart = new GameImage(this.scene, -250, 212, "jumpy");
    this.edgeCache = {
      bottom: new Int16Array(this.gridSize).fill(-1),
      top: new Int16Array(this.gridSize).fill(-1),
      left: new Int16Array(this.gridSize).fill(-1),
      right: new Int16Array(this.gridSize).fill(-1),
    };
    this.dataGrid = this.parseCells(b.level_grid_image.cells, e);
    this.initEraser();
    this.initGrid();
    a.add.existing(this);
    this.add([this.conveyorBelt, this.conveyorStart]);
  }
  parseCells(a, b) {
    const e = [];
    this.removedStitches = this.totalStitches = 0;
    for (let f = 0; f < this.gridSize; f++) {
      const h = [];
      for (let n = 0; n < this.gridSize; n++) {
        const r = b[a[f * this.gridSize + n]];
        h.push(void 0 !== r ? r : null);
        this.totalStitches++;
      }
      e.push(h);
    }
    return e;
  }
  initGrid() {
    this.rt = this.scene.add.renderTexture(
      -this.offset,
      -this.offset,
      this.totalSize,
      this.totalSize,
    );
    this.add(this.rt);
    this.rt.beginDraw();
    for (let a = 0; a < this.gridSize; a++)
      for (let b = 0; b < this.gridSize; b++) {
        const e = this.dataGrid[a][b];
        null !== e &&
          (this.rt.batchDrawFrame(
            "spritesheet",
            "yarn",
            b * this.tileSizeX,
            a * this.tileSizeY,
            1,
            this.swapRB(e),
          ),
          -1 === this.edgeCache.top[b] && (this.edgeCache.top[b] = a),
          (this.edgeCache.bottom[b] = a),
          -1 === this.edgeCache.left[a] && (this.edgeCache.left[a] = b),
          (this.edgeCache.right[a] = b));
      }
    this.rt.endDraw();
  }
  initEraser() {
    if (!this.scene.textures.exists("eraser_pixel")) {
      const graphics = this.scene.make.graphics({ x: 0, y: 0, add: !1 });
      graphics.fillStyle(16777215, 1).fillRect(
        0,
        0,
        this.tileSizeX + 1,
        this.tileSizeY,
      );
      graphics.generateTexture(
        "eraser_pixel",
        this.tileSizeX + 1,
        this.tileSizeY,
      );
      graphics.destroy();
    }
    if (!this.scene.textures.exists("eraser_pixel_down")) {
      const graphics = this.scene.make.graphics({ x: 0, y: 0, add: !1 });
      graphics
        .fillStyle(16777215, 1)
        .fillRect(0, 0, this.tileSizeX + 1, this.tileSizeX + 5);
      graphics.generateTexture(
        "eraser_pixel_down",
        this.tileSizeX + 1,
        this.tileSizeX + 5,
      );
      graphics.destroy();
    }
  }
  removeStitch(a, b) {
    this.dataGrid[b][a] = null;
    this.scene.time.delayedCall(25, () => {
      b + 1 === this.gridSize || null === this.dataGrid[b + 1][a]
        ? this.rt.erase(
            "eraser_pixel_down",
            a * this.tileSizeX,
            b * this.tileSizeY,
          )
        : this.rt.erase("eraser_pixel", a * this.tileSizeX, b * this.tileSizeY);
      if (0 < b) {
        const e = this.dataGrid[b - 1][a];
        e &&
          (this.rt.beginDraw(),
          this.rt.batchDrawFrame(
            "spritesheet",
            "yarn",
            a * this.tileSizeX,
            (b - 1) * this.tileSizeY,
            1,
            this.swapRB(e),
          ),
          this.rt.endDraw());
      }
      b === this.edgeCache.bottom[a] && this.updateEdge("bottom", a);
      b === this.edgeCache.top[a] && this.updateEdge("top", a);
      a === this.edgeCache.left[b] && this.updateEdge("left", b);
      a === this.edgeCache.right[b] && this.updateEdge("right", b);
    });
    this.removedStitches++;
    this.removedStitches === this.totalStitches && this.scene.gameOver(!0);
  }
  updateEdge(a, b) {
    let e = this.gridSize;
    if ("bottom" === a) {
      for (--e; 0 <= e; e--)
        if (null !== this.dataGrid[e][b]) {
          this.edgeCache.bottom[b] = e;
          return;
        }
      this.edgeCache.bottom[b] = -1;
    } else if ("top" === a) {
      for (a = 0; a < e; a++)
        if (null !== this.dataGrid[a][b]) {
          this.edgeCache.top[b] = a;
          return;
        }
      this.edgeCache.top[b] = -1;
    } else if ("left" === a) {
      for (a = 0; a < e; a++)
        if (null !== this.dataGrid[b][a]) {
          this.edgeCache.left[b] = a;
          return;
        }
      this.edgeCache.left[b] = -1;
    } else if ("right" === a) {
      for (--e; 0 <= e; e--)
        if (null !== this.dataGrid[b][e]) {
          this.edgeCache.right[b] = e;
          return;
        }
      this.edgeCache.right[b] = -1;
    }
  }
  swapRB(a) {
    return ((a & 255) << 16) | (((a >> 8) & 255) << 8) | ((a >> 16) & 255);
  }
}

src.register("features.gameplay.ContainerGrid", ContainerGrid);
src.expose({ ContainerGrid });

export { ContainerGrid };
