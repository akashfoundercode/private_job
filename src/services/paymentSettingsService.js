import apiClient, { resolveAssetUrl } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

export async function getPaymentSettings() {
  const response = await apiClient.get(API_ENDPOINTS.PAYMENT_SETTINGS);
  const data = response?.data ?? response;
  const settings = data?.payment ?? data?.payment_settings ?? data?.settings ?? data;
  if (!settings || typeof settings !== 'object' || !('upi_id' in settings)) {
    throw new Error('Unexpected payment settings response');
  }
  return {
    upiId: settings.upi_id ?? '',
    instructions: settings.payment_instruction ?? settings.payment_instructions ?? settings.instructions ?? '',
    qrUrl: resolveAssetUrl(settings.qr_code_url ?? settings.qr_code),
  };
}

export async function updatePaymentSettings({ upiId, instructions, qrFile }) {
  const body = new FormData();
  body.append('upi_id', upiId.trim());
  body.append('payment_instruction', instructions.trim());
  if (qrFile) body.append('qr_code', qrFile);
  const result = await apiClient.put(API_ENDPOINTS.PAYMENT_SETTINGS, body, true);
  if (result?.error) throw new Error(result.error);
  return result;
}
