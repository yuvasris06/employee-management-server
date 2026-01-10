import { MasterCurrencyService } from '@services';

export const getMasterCurrencies = async (): Promise<object[]> => {
  const currencies = await MasterCurrencyService.getAll();
  return currencies;
};
