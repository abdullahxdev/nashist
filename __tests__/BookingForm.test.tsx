import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BookingForm from "@/components/BookingForm";

test("booking form shows a validation message when no event is chosen", async () => {
  const onSubmit = jest.fn();
  render(<BookingForm events={[]} onSubmit={onSubmit} />);

  await userEvent.click(screen.getByRole("button", { name: "Reserve" }));

  expect(screen.getByRole("alert")).toHaveTextContent("Please choose an event");
  expect(onSubmit).not.toHaveBeenCalled();
});
