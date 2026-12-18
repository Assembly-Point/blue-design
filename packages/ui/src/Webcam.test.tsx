import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Webcam } from './Webcam';

const media = vi.hoisted(() => ({
  openStream: vi.fn(),
  listDevices: vi.fn(),
}));

vi.mock('@blue-design/core/media', () => ({
  mediaSupported: () => true,
  openStream: media.openStream,
  listDevices: media.listDevices,
}));

const CAMERAS = [
  { deviceId: 'cam-a', label: 'Front camera' },
  { deviceId: 'cam-b', label: 'Desk camera' },
];

function fakeStream(deviceId: string) {
  return {
    getTracks: () => [],
    getVideoTracks: () => [{ getSettings: () => ({ deviceId }) }],
  } as unknown as MediaStream;
}

function videoConstraints(): MediaTrackConstraints {
  return media.openStream.mock.calls[0]?.[0]?.video as MediaTrackConstraints;
}

const startButton = () =>
  screen.getByRole('button', { name: /Activer la caméra|Turn on the camera/ });

describe('Webcam saved camera', () => {
  beforeEach(() => {
    media.openStream.mockReset();
    media.listDevices.mockReset();
    media.listDevices.mockResolvedValue(CAMERAS);
    media.openStream.mockImplementation(async (c: MediaStreamConstraints) =>
      fakeStream((c.video as MediaTrackConstraints).deviceId ? 'cam-b' : 'cam-a'),
    );
  });

  it('falls back to the default camera and shows the not-found state when the saved camera is gone', async () => {
    render(<Webcam savedDeviceId="cam-removed" />);
    fireEvent.click(startButton());

    expect(
      await screen.findByRole('option', { name: /Caméra enregistrée|Saved camera/ }),
    ).toBeTruthy();
    expect(screen.getByText(/plus branchée|no longer connected/)).toBeTruthy();
    expect(videoConstraints().deviceId).toBeUndefined();
  });

  it('opens the saved camera by its exact id when it is still connected', async () => {
    render(<Webcam savedDeviceId="cam-b" />);
    fireEvent.click(startButton());

    await waitFor(() => expect(media.openStream).toHaveBeenCalledTimes(1));
    expect(videoConstraints().deviceId).toEqual({ exact: 'cam-b' });
    expect(screen.queryByText(/plus branchée|no longer connected/)).toBeNull();
  });
});
