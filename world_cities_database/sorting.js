class SortStrategy {
  sort(data) {
    throw new Error("sort() harus diimplementasikan oleh subclass");
  }
}

class SelectionSort extends SortStrategy {
  sort(data) {
    const n = data.length;
    let perbandingan = 0;
    for (let i = 0; i < n - 1; i++) {
      let idxMin = i;
      for (let j = i + 1; j < n; j++) {
        perbandingan++;
        if (data[j].country < data[idxMin].country) idxMin = j;
      }
      const tmp = data[i];
      data[i] = data[idxMin];
      data[idxMin] = tmp;
    }
    return perbandingan;
  }
}

class QuickSort extends SortStrategy {
  sort(data) {
    this.perbandingan = 0;
    this._quickSort(data, 0, data.length - 1);
    return this.perbandingan;
  }

  _quickSort(data, low, high) {
    if (low < high) {
      const p = this._partition(data, low, high);
      this._quickSort(data, low, p - 1);
      this._quickSort(data, p + 1, high);
    }
  }

  _partition(data, low, high) {
    const pivot = data[high].country;
    let i = low - 1;
    for (let j = low; j < high; j++) {
      this.perbandingan++;
      if (data[j].country <= pivot) {
        i++;
        const tmp = data[i]; data[i] = data[j]; data[j] = tmp;
      }
    }
    const tmp = data[i + 1]; data[i + 1] = data[high]; data[high] = tmp;
    return i + 1;
  }
}

class QuickSort3Way extends SortStrategy {
  sort(data) {
    this.perbandingan = 0;
    this._quickSort(data, 0, data.length - 1);
    return this.perbandingan;
  }

  _quickSort(data, low, high) {
    if (low >= high) return;
    const idxPivot = low + Math.floor(Math.random() * (high - low + 1));
    const pivot = data[idxPivot].country;
    let lt = low, i = low, gt = high;
    while (i <= gt) {
      this.perbandingan++;
      const negara = data[i].country;
      if (negara < pivot) {
        const tmp = data[lt]; data[lt] = data[i]; data[i] = tmp;
        lt++; i++;
      } else if (negara > pivot) {
        const tmp = data[gt]; data[gt] = data[i]; data[i] = tmp;
        gt--;
      } else {
        i++;
      }
    }
    this._quickSort(data, low, lt - 1);
    this._quickSort(data, gt + 1, high);
  }
}