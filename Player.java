public class Player {
    private String playerName;
    private int totalScore;

    public Player(String playerName) {
        this.playerName = playerName;
    }

    public void addScore(int points) {
        totalScore += points;
    }

    public int getScore() {
        return totalScore;
    }

    public String getPlayerName() {
        return playerName;
    }

    public void resetScore() {
        totalScore = 0;
    }
}
