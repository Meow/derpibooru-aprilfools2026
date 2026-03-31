defmodule PhilomenaWeb.YachtController do
  use PhilomenaWeb, :controller

  alias Philomena.Badges.Award
  alias Philomena.Badges
  alias Philomena.Repo
  import Ecto.Query

  @badge_id 409

  def create(conn, _params) do
    user = conn.assigns.current_user

    already_awarded =
      Award
      |> where(user_id: ^user.id, badge_id: ^@badge_id)
      |> Repo.exists?()

    if already_awarded do
      conn
      |> put_status(:ok)
      |> json(%{})
    else
      case Badges.create_badge_award(user, user, %{"badge_id" => @badge_id}) do
        {:ok, _award} ->
          conn
          |> put_status(:ok)
          |> json(%{})

        {:error, _changeset} ->
          conn
          |> put_status(:internal_server_error)
          |> json(%{error: "Failed to award badge"})
      end
    end
  end
end
