import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UploadPanel } from "../../components/upload-panel";

test("offers a built-in research dataset action", async () => {
  const user = userEvent.setup();
  const onLoadResearchDataset = vi.fn();

  render(
    <UploadPanel
      error={null}
      isLoadingDataset={false}
      isUploading={false}
      onFilesSelected={() => {}}
      onLoadResearchDataset={onLoadResearchDataset}
    />
  );

  await user.click(screen.getByRole("button", { name: /Load research dataset/i }));

  expect(onLoadResearchDataset).toHaveBeenCalledTimes(1);
});
