using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sams.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddQuestionAnswerKeys : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ModelAnswer",
                table: "AssessmentQuestions",
                type: "TEXT",
                maxLength: 8000,
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsCorrect",
                table: "AssessmentQuestionOptions",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ModelAnswer",
                table: "AssessmentQuestions");

            migrationBuilder.DropColumn(
                name: "IsCorrect",
                table: "AssessmentQuestionOptions");
        }
    }
}
