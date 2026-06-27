import java.util.Random;

public class NumberGame {
    private static final int MAX_ATTEMPTS = 10;
    private static final Random RANDOM = new Random();

    private int randomNumber;
    private int attemptsLeft;
    private int score;
    private int roundsPlayed;
    private int roundsWon;
    private final Player player;

    public NumberGame(String playerName) {
        this.player = new Player(playerName);
        resetGame();
    }

    public void generateRandomNumber() {
        randomNumber = RANDOM.nextInt(100) + 1;
    }

    public String checkGuess(int guess) {
        if (guess < 1 || guess > 100) {
            return "Please enter a number between 1 and 100.";
        }

        if (guess < randomNumber) {
            attemptsLeft--;
            return "Too Low";
        }

        if (guess > randomNumber) {
            attemptsLeft--;
            return "Too High";
        }

        int attemptsUsed = MAX_ATTEMPTS - attemptsLeft + 1;
        int pointsEarned = Math.max(10, 110 - (attemptsUsed * 10));
        score += pointsEarned;
        player.addScore(pointsEarned);
        roundsWon++;
        roundsPlayed++;
        return "Correct";
    }

    public void resetRound() {
        attemptsLeft = MAX_ATTEMPTS;
        generateRandomNumber();
    }

    public void resetGame() {
        attemptsLeft = MAX_ATTEMPTS;
        score = 0;
        roundsPlayed = 0;
        roundsWon = 0;
        player.resetScore();
        generateRandomNumber();
    }

    public int getScore() {
        return score;
    }

    public int getAttempts() {
        return attemptsLeft;
    }

    public int getRoundsWon() {
        return roundsWon;
    }

    public int getRoundsPlayed() {
        return roundsPlayed;
    }

    public int getRandomNumber() {
        return randomNumber;
    }

    public Player getPlayer() {
        return player;
    }
}
