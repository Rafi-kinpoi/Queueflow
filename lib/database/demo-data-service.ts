export class DemoDataService<TDataSet> {
  constructor(private readonly createDataSet: () => TDataSet) {}

  getDataSet() {
    return this.createDataSet();
  }
}
